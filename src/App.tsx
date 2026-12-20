import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CarCustomization,
  CarId,
  CarInputState,
  EnvironmentId,
  GameSettings,
  HudSnapshot,
  LevelResult,
  SaveData,
  ScreenMode,
} from './game/types';
import {
  canClaimDailyReward,
  createDefaultSave,
  evaluateAchievements,
  getCarCustomization,
  getDailyRewardAmount,
  getTodayKey,
  loadSaveData,
  writeSaveData,
} from './game/storage';
import { createFreeDriveLevel, getLevelById } from './game/levels';
import { CAR_SKINS, CAR_SPECS } from './game/cars';
import { ENVIRONMENTS } from './game/environments';
import { SoundEngine } from './game/audio';
import { ParkingGame2DEngine } from './game/game2d';
import { MainMenu } from './components/MainMenu';
import { LevelSelect } from './components/LevelSelect';
import { GarageModal } from './components/GarageModal';
import { CarCollectionModal } from './components/CarCollectionModal';
import { HudOverlay } from './components/HudOverlay';
import { LevelCompleteModal, LevelFailedModal, PauseModal } from './components/ResultModals';
import { SettingsModal } from './components/SettingsModal';
import { AchievementsModal } from './components/AchievementsModal';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ParkingGame2DEngine | null>(null);
  const audioRef = useRef<SoundEngine | null>(null);

  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const saveRef = useRef<SaveData>(save);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const [screen, setScreen] = useState<ScreenMode>('menu');
  const screenRef = useRef<ScreenMode>('menu');
  const [previousScreen, setPreviousScreen] = useState<ScreenMode>('menu');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [result, setResult] = useState<LevelResult | null>(null);
  const [failReason, setFailReason] = useState<'time' | 'collisions'>('time');
  const [activeLevelId, setActiveLevelId] = useState<number>(save.currentLevel);
  const [isFreeDrive, setIsFreeDrive] = useState(false);
  const [previewCarId, setPreviewCarId] = useState<CarId>(save.selectedCar);
  const [previewEnvId, setPreviewEnvId] = useState<EnvironmentId>('city');
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeLevelIdRef = useRef(activeLevelId);
  const isFreeDriveRef = useRef(isFreeDrive);
  useEffect(() => {
    activeLevelIdRef.current = activeLevelId;
  }, [activeLevelId]);
  useEffect(() => {
    isFreeDriveRef.current = isFreeDrive;
  }, [isFreeDrive]);
  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  const commitSave = useCallback((updater: (draft: SaveData) => void) => {
    const next: SaveData = {
      ...saveRef.current,
      selectedSkin: { ...saveRef.current.selectedSkin },
      carCustomizations: { ...saveRef.current.carCustomizations },
      unlockedCars: [...saveRef.current.unlockedCars],
      unlockedSkins: [...saveRef.current.unlockedSkins],
      unlockedEnvironments: [...saveRef.current.unlockedEnvironments],
      unlockedAchievements: [...saveRef.current.unlockedAchievements],
      levelProgress: { ...saveRef.current.levelProgress },
      settings: { ...saveRef.current.settings },
    };
    updater(next);
    writeSaveData(next);
    saveRef.current = next;
    setSave(next);
    return next;
  }, []);

  // Initialize pure HTML5 Canvas 2D 360-degree game engine once
  useEffect(() => {
    if (!mountRef.current) return;
    const audio = new SoundEngine();
    audioRef.current = audio;
    const initial = saveRef.current;
    audio.configure(
      initial.settings.soundEnabled,
      initial.settings.musicEnabled,
      initial.settings.sfxVolume,
      initial.settings.musicVolume
    );

    const engine = new ParkingGame2DEngine(
      mountRef.current,
      {
        onHudUpdate: (snap) => setHud(snap),
        onCollision: () => {
          commitSave((d) => {
            d.totalCollisions++;
          });
        },
        onLevelComplete: (time, collisions) => {
          const lvlId = activeLevelIdRef.current;
          if (isFreeDriveRef.current || lvlId <= 0) return;
          const level = getLevelById(lvlId);
          const curSave = saveRef.current;
          const prevProg = curSave.levelProgress[lvlId];

          let stars = 1;
          if (collisions === 0 && time <= level.parTime) stars = 3;
          else if (collisions <= 1 && time <= level.parTime * 1.5) stars = 2;

          const baseReward = prevProg?.completed ? Math.round(level.coinReward * 0.35) : level.coinReward;
          const timeBonus = time <= level.parTime ? Math.round((level.parTime - time) * 3) : 0;
          const perfectBonus = collisions === 0 ? 90 : 0;
          const totalEarned = baseReward + timeBonus + perfectBonus;

          let newlyUnlocked = [] as ReturnType<typeof evaluateAchievements>;
          commitSave((d) => {
            d.coins += totalEarned;
            d.totalLevelsPlayed++;
            if (collisions === 0) d.totalPerfectParks++;
            const existing = d.levelProgress[lvlId];
            d.levelProgress[lvlId] = {
              completed: true,
              stars: Math.max(existing?.stars ?? 0, stars),
              bestTime: existing ? Math.min(existing.bestTime, time) : time,
              bestCollisions: existing ? Math.min(existing.bestCollisions, collisions) : collisions,
            };
            if (lvlId + 1 <= 500) {
              d.highestUnlockedLevel = Math.max(d.highestUnlockedLevel, lvlId + 1);
              d.currentLevel = lvlId + 1;
            }
            newlyUnlocked = evaluateAchievements(d);
          });

          setResult({
            levelId: lvlId,
            levelName: level.name,
            stars,
            time,
            parTime: level.parTime,
            collisions,
            baseReward,
            timeBonus,
            perfectBonus,
            totalEarned,
            isNewBest: !prevProg || stars > prevProg.stars || time < prevProg.bestTime,
            newlyUnlockedAchievements: newlyUnlocked,
            nextLevelId: lvlId < 500 ? lvlId + 1 : null,
          });
          setScreen('complete');
          engineRef.current?.setScreenMode('complete');
        },
        onLevelFailed: (reason) => {
          setFailReason(reason);
          setScreen('failed');
          engineRef.current?.setScreenMode('failed');
        },
      },
      audio
    );

    engine.configure(
      initial.settings.quality,
      initial.settings.steeringSensitivity,
      initial.settings.showGuidelines,
      initial.settings.autoQuality
    );
    const skin = initial.selectedSkin[initial.selectedCar] ?? 'pearl_white';
    engine.loadShowcase(
      initial.selectedCar,
      skin,
      'city',
      getCarCustomization(initial, initial.selectedCar)
    );
    engineRef.current = engine;

    const unlockAudio = () => {
      audio.unlock();
      if (screenRef.current === 'menu') audio.startMusic();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      engine.dispose();
      audio.dispose();
      engineRef.current = null;
      audioRef.current = null;
    };
  }, [commitSave]);

  // Global ESC pause toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (screenRef.current === 'playing') {
          setScreen('paused');
          engineRef.current?.setScreenMode('paused');
        } else if (screenRef.current === 'paused') {
          setScreen('playing');
          engineRef.current?.setScreenMode('playing');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const launchLevel = useCallback((levelId: number) => {
    audioRef.current?.playClick();
    audioRef.current?.stopMusic();
    const lvl = getLevelById(levelId);
    const cur = saveRef.current;
    const skin = cur.selectedSkin[cur.selectedCar] ?? 'pearl_white';
    setActiveLevelId(lvl.id);
    setIsFreeDrive(false);
    setResult(null);
    engineRef.current?.loadLevel(lvl, cur.selectedCar, skin, false, getCarCustomization(cur, cur.selectedCar));
    engineRef.current?.setScreenMode('playing');
    setScreen('playing');
  }, []);

  const launchFreeDrive = useCallback((envId: EnvironmentId) => {
    audioRef.current?.playClick();
    audioRef.current?.stopMusic();
    const lvl = createFreeDriveLevel(envId);
    const cur = saveRef.current;
    const skin = cur.selectedSkin[cur.selectedCar] ?? 'pearl_white';
    setActiveLevelId(0);
    setIsFreeDrive(true);
    setResult(null);
    engineRef.current?.loadLevel(lvl, cur.selectedCar, skin, true, getCarCustomization(cur, cur.selectedCar));
    engineRef.current?.setScreenMode('playing');
    setScreen('playing');
  }, []);

  const goMenu = useCallback(() => {
    audioRef.current?.playClick();
    const cur = saveRef.current;
    const skin = cur.selectedSkin[cur.selectedCar] ?? 'pearl_white';
    engineRef.current?.loadShowcase(cur.selectedCar, skin, previewEnvId, getCarCustomization(cur, cur.selectedCar));
    engineRef.current?.setScreenMode('menu');
    setScreen('menu');
    audioRef.current?.startMusic();
  }, [previewEnvId]);

  const openGarage = useCallback(() => {
    audioRef.current?.playClick();
    const cur = saveRef.current;
    setPreviewCarId(cur.selectedCar);
    const skin = cur.selectedSkin[cur.selectedCar] ?? 'pearl_white';
    engineRef.current?.setScreenMode('garage');
    engineRef.current?.loadShowcase(cur.selectedCar, skin, previewEnvId, getCarCustomization(cur, cur.selectedCar));
    setScreen('garage');
  }, [previewEnvId]);

  const handleClaimDaily = useCallback(() => {
    const cur = saveRef.current;
    if (!canClaimDailyReward(cur)) return;
    const reward = getDailyRewardAmount(cur.dailyStreak);
    audioRef.current?.playVictory();
    commitSave((d) => {
      d.coins += reward;
      d.dailyStreak += 1;
      d.lastDailyClaimDate = getTodayKey();
      evaluateAchievements(d);
    });
    showToast(`Daily Reward Claimed: +${reward} coins!`);
  }, [commitSave, showToast]);

  const handlePreviewCar = useCallback((id: CarId) => {
    audioRef.current?.playClick();
    setPreviewCarId(id);
    const cur = saveRef.current;
    const skin = cur.selectedSkin[id] ?? 'pearl_white';
    engineRef.current?.updateShowcaseCar(id, skin, getCarCustomization(cur, id));
  }, []);

  const handlePreviewEnv = useCallback(
    (id: EnvironmentId) => {
      audioRef.current?.playClick();
      setPreviewEnvId(id);
      const cur = saveRef.current;
      const skin = cur.selectedSkin[previewCarId] ?? 'pearl_white';
      engineRef.current?.loadShowcase(previewCarId, skin, id, getCarCustomization(cur, previewCarId));
    },
    [previewCarId]
  );

  const handleBuyOrSelectCar = useCallback(
    (id: CarId) => {
      const spec = CAR_SPECS.find((c) => c.id === id);
      if (!spec) return;
      const cur = saveRef.current;
      if (cur.unlockedCars.includes(id)) {
        audioRef.current?.playClick();
        commitSave((d) => {
          d.selectedCar = id;
        });
        const skin = cur.selectedSkin[id] ?? 'pearl_white';
        engineRef.current?.updateShowcaseCar(id, skin, getCarCustomization(cur, id));
        return;
      }
      if (cur.coins < spec.price) return;
      audioRef.current?.playVictory();
      commitSave((d) => {
        d.coins -= spec.price;
        d.unlockedCars.push(id);
        d.selectedCar = id;
        evaluateAchievements(d);
      });
      const skin = cur.selectedSkin[id] ?? 'pearl_white';
      engineRef.current?.updateShowcaseCar(id, skin, getCarCustomization(cur, id));
      showToast(`Unlocked ${spec.name}!`);
    },
    [commitSave, showToast]
  );

  const handleBuyOrSelectSkin = useCallback(
    (skinId: string) => {
      const skin = CAR_SKINS.find((s) => s.id === skinId);
      if (!skin) return;
      const cur = saveRef.current;
      if (cur.unlockedSkins.includes(skinId)) {
        audioRef.current?.playClick();
        commitSave((d) => {
          d.selectedSkin[previewCarId] = skinId;
        });
        engineRef.current?.updateShowcaseCar(previewCarId, skinId, getCarCustomization(cur, previewCarId));
        return;
      }
      if (cur.coins < skin.price) return;
      audioRef.current?.playClick();
      commitSave((d) => {
        d.coins -= skin.price;
        d.unlockedSkins.push(skinId);
        d.selectedSkin[previewCarId] = skinId;
        evaluateAchievements(d);
      });
      engineRef.current?.updateShowcaseCar(previewCarId, skinId, getCarCustomization(cur, previewCarId));
      showToast(`Unlocked ${skin.name} paint!`);
    },
    [commitSave, previewCarId, showToast]
  );

  const handleUpdateCustomization = useCallback(
    (carId: CarId, patch: Partial<CarCustomization>) => {
      audioRef.current?.playClick();
      const next = commitSave((d) => {
        const curCustom = getCarCustomization(d, carId);
        d.carCustomizations[carId] = { ...curCustom, ...patch };
      });
      const skin = next.selectedSkin[carId] ?? 'pearl_white';
      engineRef.current?.updateShowcaseCar(carId, skin, getCarCustomization(next, carId));
    },
    [commitSave]
  );

  const handleBuyOrSelectEnv = useCallback(
    (id: EnvironmentId) => {
      const env = ENVIRONMENTS.find((e) => e.id === id);
      if (!env) return;
      const cur = saveRef.current;
      if (cur.unlockedEnvironments.includes(id) || cur.coins < env.price) return;
      audioRef.current?.playVictory();
      commitSave((d) => {
        d.coins -= env.price;
        d.unlockedEnvironments.push(id);
        evaluateAchievements(d);
      });
      setPreviewEnvId(id);
      const skin = cur.selectedSkin[previewCarId] ?? 'pearl_white';
      engineRef.current?.loadShowcase(previewCarId, skin, id, getCarCustomization(cur, previewCarId));
      showToast(`Unlocked ${env.name}!`);
    },
    [commitSave, previewCarId, showToast]
  );

  const handleSettingsChange = useCallback(
    (patch: Partial<GameSettings>) => {
      const next = commitSave((d) => {
        Object.assign(d.settings, patch);
      });
      audioRef.current?.configure(
        next.settings.soundEnabled,
        next.settings.musicEnabled,
        next.settings.sfxVolume,
        next.settings.musicVolume
      );
      engineRef.current?.configure(
        next.settings.quality,
        next.settings.steeringSensitivity,
        next.settings.showGuidelines,
        next.settings.autoQuality
      );
    },
    [commitSave]
  );

  const handleResetProgress = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    const fresh = createDefaultSave();
    writeSaveData(fresh);
    saveRef.current = fresh;
    setSave(fresh);
    setConfirmReset(false);
    setPreviewCarId(fresh.selectedCar);
    engineRef.current?.loadShowcase(fresh.selectedCar, 'pearl_white', 'city', getCarCustomization(fresh, fresh.selectedCar));
    setScreen('menu');
  }, [confirmReset]);

  const handleTouchInput = useCallback((patch: Partial<CarInputState>) => {
    engineRef.current?.setTouchInput(patch);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0c0f14]">
      {/* Pure HTML5 Canvas 2D 360-degree viewport */}
      <div ref={mountRef} className="fixed inset-0 w-full h-full z-0" />

      {screen === 'menu' && (
        <MainMenu
          save={save}
          onPlay={() => launchLevel(1)}
          onContinue={() => launchLevel(Math.min(500, save.currentLevel))}
          onOpenLevels={() => {
            audioRef.current?.playClick();
            setScreen('levels');
          }}
          onOpenGarage={openGarage}
          onOpenCollection={() => {
            audioRef.current?.playClick();
            engineRef.current?.setScreenMode('collection');
            setScreen('collection');
          }}
          onOpenFreeDrive={() => launchFreeDrive(previewEnvId)}
          onOpenAchievements={() => {
            audioRef.current?.playClick();
            setScreen('achievements');
          }}
          onOpenSettings={() => {
            audioRef.current?.playClick();
            setPreviousScreen('menu');
            setScreen('settings');
          }}
          onClaimDaily={handleClaimDaily}
        />
      )}

      {screen === 'levels' && (
        <LevelSelect save={save} onSelectLevel={(id) => launchLevel(id)} onClose={goMenu} />
      )}

      {screen === 'garage' && (
        <GarageModal
          save={save}
          previewCarId={previewCarId}
          previewEnvId={previewEnvId}
          onPreviewCar={handlePreviewCar}
          onPreviewEnv={handlePreviewEnv}
          onBuyOrSelectCar={handleBuyOrSelectCar}
          onBuyOrSelectSkin={handleBuyOrSelectSkin}
          onUpdateCustomization={handleUpdateCustomization}
          onBuyOrSelectEnv={handleBuyOrSelectEnv}
          onZoomChange={(z) => engineRef.current?.setCameraZoom(z)}
          onDriveFree={launchFreeDrive}
          onClose={goMenu}
        />
      )}

      {screen === 'collection' && (
        <CarCollectionModal
          save={save}
          onBuyOrSelectCar={handleBuyOrSelectCar}
          onClose={goMenu}
        />
      )}

      {screen === 'playing' && hud && (
        <HudOverlay
          hud={hud}
          soundEnabled={save.settings.soundEnabled}
          showTouchControls={save.settings.showTouchControls}
          onToggleSound={() => handleSettingsChange({ soundEnabled: !save.settings.soundEnabled })}
          onCycleCamera={() => engineRef.current?.cycleCameraMode()}
          onPause={() => {
            setScreen('paused');
            engineRef.current?.setScreenMode('paused');
          }}
          onReset={() => engineRef.current?.resetLevel()}
          onTouchInput={handleTouchInput}
        />
      )}

      {screen === 'paused' && (
        <PauseModal
          levelLabel={isFreeDrive ? 'Free Drive' : `Level ${activeLevelId}`}
          onResume={() => {
            setScreen('playing');
            engineRef.current?.setScreenMode('playing');
          }}
          onRestart={() => {
            engineRef.current?.resetLevel();
            setScreen('playing');
            engineRef.current?.setScreenMode('playing');
          }}
          onSettings={() => {
            setPreviousScreen('paused');
            setScreen('settings');
          }}
          onLevels={() => setScreen('levels')}
          onMenu={goMenu}
        />
      )}

      {screen === 'complete' && result && (
        <LevelCompleteModal
          result={result}
          onNext={() => {
            if (result.nextLevelId) launchLevel(result.nextLevelId);
          }}
          onRetry={() => launchLevel(result.levelId)}
          onMenu={goMenu}
        />
      )}

      {screen === 'failed' && (
        <LevelFailedModal
          reason={failReason}
          levelId={activeLevelId}
          onRetry={() => launchLevel(activeLevelId)}
          onMenu={goMenu}
        />
      )}

      {screen === 'settings' && (
        <SettingsModal
          settings={save.settings}
          onChange={handleSettingsChange}
          onResetProgress={handleResetProgress}
          onClose={() => {
            setConfirmReset(false);
            setScreen(previousScreen);
            if (previousScreen === 'playing') engineRef.current?.setScreenMode('playing');
          }}
        />
      )}

      {screen === 'achievements' && <AchievementsModal save={save} onClose={goMenu} />}

      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 hud-panel-solid rounded-lg px-5 py-2.5 text-xs font-semibold text-emerald-300 border border-emerald-500/40">
          {toast}
        </div>
      )}

      {screen === 'settings' && confirmReset && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 hud-panel-solid rounded-lg px-5 py-3 flex items-center gap-4 border border-rose-500/40">
          <span className="text-xs text-rose-200">Click Reset Data again to permanently erase all progress.</span>
          <button
            onClick={() => setConfirmReset(false)}
            className="text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
