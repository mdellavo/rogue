import {
  DataStore,
} from './DataStore';

function choice(items: any[]) {
  return items[Math.floor(Math.random() * items.length)];
}


export class SfxUtil {
  static musicPlayer?: HTMLAudioElement;

  static playMusic(url: string) {
    SfxUtil.stopMusic();
    SfxUtil.musicPlayer = new Audio(url);
    SfxUtil.musicPlayer.play();
  }

  static stopMusic() {
    if (SfxUtil.musicPlayer) {
      SfxUtil.musicPlayer.pause();
      SfxUtil.musicPlayer = undefined;
    }
  }
  static shuffleMusic() {
    if (!DataStore.instance.settings.playMusic)
      return;
    if (!DataStore.instance.music)
      return;
    const music = choice(DataStore.instance.music);
    SfxUtil.playMusic(music);
  }
}

export class GfxUtil {
  static drawTile(ctx: CanvasRenderingContext2D, x: number, y: number, tile_index: number, width?: number, height?: number) {
    const ds = DataStore.instance;
    if (!ds.tileset)
      return;

    const pos = ds.tileset.tilemap[tile_index][0];
    ctx.drawImage(
      ds.tiles,
      pos[0] * ds.tileset.tilesize,
      pos[1] * ds.tileset.tilesize,
      ds.tileset.tilesize,
      ds.tileset.tilesize,
      x,
      y,
      width || ds.tileset.tilesize,
      height || ds.tileset.tilesize,
    );
  }

  static fillTile(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, width?: number, height?: number) {
    const ds = DataStore.instance;
    if (!ds.tileset)
      return;

    const tilesize = ds.tileset.tilesize * ds.scale;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width || tilesize, height || tilesize);
  }
}
