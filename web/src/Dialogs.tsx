import type { JSX } from 'react';
import React, {
  useEffect,
  useState,
  useRef,
} from 'react';


import {
  Action,
  DataStore,
  Item,
  PlayerInfo,
  ObjectType,
} from './DataStore'

import { GfxUtil, SfxUtil } from './Utils';

interface DialogProps {
  children?: JSX.Element[] | JSX.Element;
  title: string;
  callback: () => void;
}


export const Dialog = (props: DialogProps) => {
  return (
    <div className="dialog">
      <div className="dialog-titlebar">
        <a className="dialog-close" onClick={(e) => { e.preventDefault(); props.callback()}} href="?close"><strong>&#10005;</strong></a>
        <strong>{props.title}</strong>
      </div>
      <div className="dialog-body">
        {props.children}
      </div>
    </div>
  );
}

export const HelpDialog = (props: DialogProps) => {
  return (
    <Dialog title="Help" callback={props.callback}>
      <h4>Controls</h4>
      <h5>Mouse</h5>
      <p>Click on a position, item, enemy or door to interact.  Use scroll wheel to change zoom</p>
      <h5>Keyboard</h5>
      <pre>
        <strong>w/a/s/d</strong> - to move N/W/S/E<br/>
        <strong>.</strong>       - to enter doors<br/>
        <strong>p</strong>       - to pickup items<br/>
        <strong>f</strong>       - to attack surrounding<br/>
        <strong>i</strong>       - to show/hide inventory<br/>
        <strong>h</strong>       - to show/hide help<br/>
        <strong>+</strong>       - increase zoom<br/>
        <strong>-</strong>       - decrease zoom<br/>
      </pre>
    </Dialog>
  );
}

interface InventoryItemProps {
  onItemClick(item: Item): void;
  item: Item;
}

const InventoryItem = (props: InventoryItemProps) => {

  const canvas = useRef<HTMLCanvasElement|null>(null);
  const className = props.item.equipped ? "inventory-item equipped" : "inventory-item";

  useEffect(() => {
    if (canvas != null && canvas.current != null) {
      const canvasObj = canvas.current as HTMLCanvasElement;
      const ctx = canvasObj.getContext("2d");
      if (ctx != null) {
        GfxUtil.drawTile(ctx, 0, 0, props.item.idx);
      }
    }
  });

  return (
    <div className={className} onClick={() => props.onItemClick(props.item) }>
      <canvas tabIndex={0} ref={canvas} width={DataStore?.instance?.tileset?.tilesize} height={DataStore?.instance?.tileset?.tilesize} />
      <p className="inventory-item-name">
        {props.item.name}
      </p>
    </div>
  );
}


export const InventoryDialog = (props: DialogProps) => {

  const [inventory, setInventory] = useState<Item[]>([]);

  useEffect(() => {
    DataStore.instance.send({action: Action.INVENTORY}, (msg) => {
      setInventory(msg.inventory);
    });
  });

  const onItemClick = (item: Item) => {
    if (item.type === ObjectType.EQUIPMENT) {
      DataStore.instance.send({action: Action.EQUIP, item: item.id}, (msg) => {
        for (let i = 0; i < inventory.length; i++) {
          if (inventory[i].id === msg.id) {
            inventory[i].equipped = msg.equipped;
            setInventory(inventory);
            break;
          }
        }
      });
    } else if (item.type === ObjectType.ITEM) {
      DataStore.instance.send({action: Action.USE, item: item.id}, (msg) => {
        setInventory(inventory.filter((i) => {
          return i.id !== msg.id;
        }));
      });
    }
  }

  const items = inventory.map((item) => {
    return <InventoryItem key={item.id} item={item} onItemClick={onItemClick}/>;
  });

  return (
    <Dialog title="Inventory" callback={props.callback}>
      <h4>Equipment</h4>
      <p>
        Equip weapons and armor by clicking on them.<br/>
        Use items by clicking on them.<br/>
      </p>
      <div className="inventory">
        {items}
      </div>
      <div className="clear">
      </div>
    </Dialog>
  );
}

interface PlayerValuesProps {
  [values: string]: any,
}

const PlayerValues = (props: PlayerValuesProps) => {

  const parts = [];
  for (var k in props.values) {
    parts.push(<div key={k}>{k}: <strong>{props.values[k]}</strong></div>);
  }

  return (
    <div className="player-values">
      {parts}
    </div>
  );
};


export interface PlayerDialogProps {
  callback: () => void;
}

export const PlayerDialog = (props: PlayerDialogProps) => {

  const [playerInfo, setPlayerInfo] = useState<null|PlayerInfo>(null);

  useEffect(() => {
    DataStore.instance.send({action: Action.PLAYER_INFO}, (msg) => {
      setPlayerInfo(msg.player_info);
    });
  }, []);

  var body = [];
  if (playerInfo) {
    body.push(<h4 key="h-attrs">Attributes</h4>);
    body.push(<PlayerValues className="player-attrs" key="attrs" values={playerInfo.attributes}/>);
    body.push(<h4 key="h-stats">Stats</h4>);
    body.push(<PlayerValues className="player-stats" key="stats" values={playerInfo.stats}/>);
  } else {
    body.push(<div key="loading">Loading...</div>);
  }

  return (
    <Dialog title={playerInfo ? playerInfo.name : "Player"} callback={props.callback}>
      {body}
    </Dialog>
  );
};


export interface BasicDialogProps {
  callback: () => void;
}

export const SettingsDialog = (props: BasicDialogProps) => {

  const onMusicChanged = (event: React.ChangeEvent<HTMLInputElement>) => {
    DataStore.instance.settings.playMusic = event.target.checked;
    if (event.target.checked)
      SfxUtil.shuffleMusic();
    else
      SfxUtil.stopMusic();

    DataStore.instance.save(window.localStorage);
  };

  return (
    <Dialog title="Settings" callback={props.callback}>
      <div>
        <input type="checkbox" name="play_music" defaultChecked={DataStore.instance.settings.playMusic} onChange={onMusicChanged} />
        <span>Music</span>
      </div>
    </Dialog>
  );
};
