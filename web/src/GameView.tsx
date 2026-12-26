import {
  KeyboardEvent,
  WheelEvent,
  MouseEvent,
  TouchEvent,
  useEffect,
  useState,
  useRef,
} from 'react';


import {
  DataStore,
  FrameUpdateMessage,
  NoticeMessage,
  PlayerStatsMessage,
  PlayerStats,
  PlayerProfile,
  Action,
} from './DataStore';


import {
  MapRenderer,
  Position
} from './Renderer';

import {
  HelpDialog,
  PlayerDialog,
  InventoryDialog,
  SettingsDialog,
} from './Dialogs';

import { SfxUtil } from './Utils';

export enum PlayerState {
  DISCONNECTED = 0,
  CONNECTING = 1,
  CONNECTED = 2,
  ERROR = -1,
};



export interface CanvasProps {
  profile: PlayerProfile,
}

export interface PressedMap {
  [key: string]: boolean;
}

export interface KeyHandler {
  [key: string]: () => void;
}

export const GameView = (props: CanvasProps) => {

  console.log("new CanvasView");

  const canvas = useRef<HTMLCanvasElement>(null);
  const minimap = useRef<HTMLCanvasElement>(null);

  const pressed = useRef<PressedMap>({});
  const clicked = useRef<Position | undefined>(undefined);

  const [showHelp, setShowHelp] = useState(true);
  const [showInventory, setShowInventory] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [playerState, setPlayerState] = useState(PlayerState.CONNECTING);
  const [playerStats, setPlayerStats] = useState<null | PlayerStats>(null);

  const onUnload = (event: any) => {
    event.preventDefault();
    return "";
  };

  const connectionListener = {
    onConnected: (event: Event) => {
      setPlayerState(PlayerState.CONNECTED);
      window.addEventListener("beforeunload", onUnload);
    },
    onDisconnected: (event: Event) => {
      setPlayerState(PlayerState.DISCONNECTED);
      SfxUtil.stopMusic();
      window.removeEventListener("beforeunload", onUnload);
    },
    onError: (event: Event) => {
      setPlayerState(PlayerState.ERROR);
    },
  };

  useEffect(() => {

    DataStore.instance.addEventListener("tiles", (msg) => {
      requestAnimationFrame(() => {
        onFrame(msg);
      });
    });
    DataStore.instance.addEventListener("notice", (msg) => { onNotice(msg); });
    DataStore.instance.addEventListener("stats", (msg) => { onStats(msg); });
    DataStore.instance.addEventListener("_log", (msg) => { onLog(); });

    DataStore.instance.addEventListener("obj", (msg) => {
      // console.log("obj", msg);
    });

    DataStore.instance.connect(connectionListener, props.profile);

    function resize() {

      if (!(canvas.current && minimap.current))
        return;

      if (!(DataStore.instance && DataStore.instance.tileset))
        return;

      const tilesize = DataStore.instance.tileset.tilesize * DataStore.instance.scale;
      canvas.current.width = Math.floor(Math.floor(window.innerWidth / tilesize) * tilesize);
      canvas.current.height = Math.floor(Math.floor(window.innerHeight / tilesize) * tilesize);

      minimap.current.width = 200;
      minimap.current.height = 200;
    }
    window.addEventListener("resize", resize);
    resize();

    canvas.current?.addEventListener("touchstart", onTouchStart, {passive: false});

    canvas.current?.focus();
    SfxUtil.shuffleMusic();

    if (minimap.current) {
      const ctx = minimap.current.getContext("2d");
      if (ctx)
        MapRenderer.clearMap(ctx);
    }

    if (canvas.current) {
      const ctx = canvas.current.getContext("2d");
      if (ctx) {
        MapRenderer.clearMap(ctx);
        if (DataStore.instance.lastMapId) {
          MapRenderer.redrawMap(ctx, DataStore.instance.maps[DataStore.instance.lastMapId]);
        }
      }
    }
  }, []);

  const onFrame = (msg: FrameUpdateMessage) => {

    if (!(canvas.current && minimap.current))
      return;

    const ctx = canvas.current.getContext("2d");
    if (ctx) {
      MapRenderer.renderMap(ctx, msg, clicked.current || null);
    }

    const minimapCtx = minimap.current.getContext("2d");
    if (minimapCtx) {
      const minimapScale = minimap.current.width / msg.width;
      MapRenderer.renderMiniMap(minimapCtx, minimapScale, msg);
    }
  };

  const onLog = () => {

  };

  const onNotice = (event: NoticeMessage) => {
    if (event.mood) {
      SfxUtil.shuffleMusic();
    }

    if (!(canvas.current && minimap.current)) {
      return;
    }

    const ctx = canvas.current?.getContext("2d");
    const miniCtx = minimap.current?.getContext("2d");

    if (!(ctx && miniCtx)) {
      return;
    }

    MapRenderer.clearMap(ctx);
    MapRenderer.clearMap(miniCtx);

    if (event.entered && event.entered in DataStore.instance.maps) {
      const minimapScale = minimap.current.width / canvas.current.width;
      MapRenderer.redrawMiniMap(miniCtx, DataStore.instance.maps[event.entered], minimapScale);
      MapRenderer.redrawMap(ctx, DataStore.instance.maps[event.entered]);
    }
  };

  const onStats = (event: PlayerStatsMessage) => {
    setPlayerStats(event.stats);
  };

  const handleKeyPress = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    pressed.current[key] = event.type === 'keydown';
    return key;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    handleKeyPress(event);
  };

  const onKeyUp = (event: KeyboardEvent) => {
    handleKeyPress(event);
    var dx = 0;
    var dy = 0;

    const handlers: KeyHandler = {
      "w": () => { dy-- },
      "a": () => { dx-- },
      "s": () => { dy++ },
      "d": () => { dx++ },
      "p": () => {
        DataStore.instance.send({action: Action.PICKUP});
      },
      ".": () => {
        DataStore.instance.send({action: Action.ENTER});
      },
      "f": () => {
        DataStore.instance.send({action: Action.MELEE});
      },
      "i": () => {
        if (showInventory)
          closeInventoryDialog();
        else
          showInventoryDialog();
      },
      "h": () => {
        if (showHelp)
          closeHelpDialog();
        else
          showHelpDialog();
      },
      "+": () => {
        DataStore.instance.incrementScale(.1);
      },
      "-": () => {
        DataStore.instance.incrementScale(-.1);
      },
    };

    for (let key in pressed.current) {
      const handler = handlers[key];
      if (handler) {
        handler();
      }
    }

    if (dx !== 0 || dy !== 0) {
      DataStore.instance.send({action: Action.MOVE, direction: [dx, dy]});
    }
    pressed.current = {};
  };

  const onBlur = () => {
    if (canvas.current)
      canvas.current.focus();
  }

  const setWaypoint = (x: number, y: number) => {

    if (!canvas.current) {
      return;
    }

    if (!(DataStore.instance && DataStore.instance.tileset))
      return;

    const tilesize = DataStore.instance.tileset.tilesize * DataStore.instance.scale;
    const width = Math.floor(canvas.current.clientWidth / tilesize);
    const height = Math.floor(canvas.current.clientHeight / tilesize);
    clicked.current = [x, y];
    console.log("waypoint",
                "dim",
                width, height,
                "ev", x, y,
                Math.round(x / tilesize),
                Math.round(y / tilesize),
                Math.floor(x / tilesize) - Math.floor(width / 2),
                Math.floor(y / tilesize) - Math.floor(height / 2)
    );
    const relpos = [
      Math.round(x / tilesize) - Math.floor(width / 2) -1,  // WTF
      Math.round(y / tilesize) - Math.floor(height / 2) -1
    ];
    DataStore.instance.send({action: Action.WAYPOINT, pos: relpos});
  };

  const clearWaypoint = () => {
    clicked.current = undefined;
  };

  const onMouseDown = (event: MouseEvent) => {
    if (!canvas.current)
      return;

    const rect = canvas.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setWaypoint(x, y);
    return false;
  };

  const onMouseUp = (event: MouseEvent) => {
    clearWaypoint();
  };

  const onContextMenu = (event: MouseEvent) => {
    event.preventDefault();
  };

  const onTouchStart = (event: any) => {
    event.preventDefault();

    if (!canvas.current)
      return;

    const rect = canvas.current.getBoundingClientRect();
    const touch = event.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    setWaypoint(x, y);
  };

  const onTouchEnd = (event: TouchEvent) => {
    event.preventDefault();

    if (!canvas.current)
      return;

    clearWaypoint();
  };

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) {
      DataStore.instance.incrementScale(-event.deltaY * 0.01);
    }
  };

  const closeAllDialogs = () => {
    setShowPlayer(false);
    setShowInventory(false);
    setShowHelp(false);
    setShowSettings(false);
  }

  const showPlayerDialog = () => {
    setShowPlayer(true);
  };

  const showInventoryDialog = () => {
    setShowInventory(true);
  };

  const closeInventoryDialog = () => {
    setShowInventory(false);
  };

  const showHelpDialog = () => {
    setShowHelp(true);
  };

  const closeHelpDialog = () => {
    setShowHelp(false);
  };

  const showSettingsDialog = () => {
    setShowSettings(true);
  };

  let status;
  if (playerState === PlayerState.CONNECTING) {
    status = (
      <div className="splash">
        Connecting...
      </div>
    );
  } else if (playerState === PlayerState.ERROR) {
    status = (
      <div className="splash">
        ERROR!!!
      </div>
    );
  } else if (playerState === PlayerState.DISCONNECTED) {
    status = (
      <div className="splash disconnected">
        DISCONNECTED!!!<br />
        Hit reload to try again...
      </div>
    );
  }

  let dialog;
  if (showHelp) {
    dialog = <HelpDialog title="Help" callback={closeAllDialogs} />;
  }

  if (showPlayer) {
    dialog = <PlayerDialog callback={closeAllDialogs} />;
  }

  if (showInventory) {
    dialog = <InventoryDialog title="Inventory" callback={closeAllDialogs} />;
  }

  if (showSettings) {
    dialog = <SettingsDialog callback={closeAllDialogs} />;
  }

  const log = DataStore.instance.log.map((l, i) => {
    return (
      <div key={i} className={l.type}>
        {l.message}
      </div>
    );
  });

  let stats;
  if (playerStats && playerStats.tot) {
    const text = (playerStats.hp >= 0 ? playerStats.hp : 0) + " of " + playerStats.tot;
    stats = (
      <div className="stats">
        Health:
        <div className="progress-bar">
          <span style={{ width: playerStats.hp / playerStats.tot * 100 + "%" }}>{text}</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="toolbar">
        <button className="help" onClick={showHelpDialog}>Help</button>
        <button className="settings" onClick={showSettingsDialog}>Settings</button>
        <button className="player" onClick={showPlayerDialog}>Player</button>
        <button className="inventory" onClick={showInventoryDialog}>Inventory</button>
      </div>

      {status}
      {stats}

      <canvas className="minimap" ref={minimap} width={200} height={200}/>
      <canvas className="playarea" tabIndex={0} ref={canvas}
        width={800} height={800}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={onBlur}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onTouchEnd={onTouchEnd}
        onContextMenu={onContextMenu}
        onWheel={onWheel}
      />

      <div className="log">
        {log}
      </div>

      <div className="footer">
      </div>

      {dialog}
    </>
  );
};
