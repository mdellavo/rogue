import {
  DataStore,
  Map,
  FrameUpdateMessage,
} from './DataStore';

import { GfxUtil } from './Utils';

export type Position = [number, number];


export class MapRenderer {

  static renderObjects(ctx: CanvasRenderingContext2D, msg: FrameUpdateMessage) {

    if (!DataStore.instance.tileset) {
      console.log("no tileset!")
      return;
    }

    const orig_tilesize = DataStore.instance.tileset.tilesize;
    const tilesize = orig_tilesize * DataStore.instance.scale; // scaled
    const canvas_width = ctx.canvas.clientWidth;
    const canvas_height = ctx.canvas.clientHeight;

    const canvas_tile_width = Math.floor(canvas_width / tilesize);
    const canvas_tile_height = Math.floor(canvas_height / tilesize);

    const map = DataStore.instance.maps[msg.id];
    const tile_min_x = msg.x - Math.floor(canvas_tile_width/2);
    const tile_min_y = msg.y - Math.floor(canvas_tile_height/2);
    for (let y=0; y<canvas_tile_height; y++) {
      const row_idx = tile_min_y + y;
      if (row_idx < 0)
        continue;
      const row = map.getRawData()[row_idx];
      if (!row)
        continue;

      for (let x=0; x<canvas_tile_width; x++) {
        const cell_idx = tile_min_x + x;
        if (cell_idx in row) {
          const tile_index = row[cell_idx][1];
          if (tile_index > 0) {
            const [target_x, target_y] = [x * tilesize, y * tilesize];
            GfxUtil.drawTile(ctx, target_x, target_y, tile_index, tilesize);
          }
        }
      }
    }

    // Render Objects
    const obj_min_x = Math.floor(canvas_tile_width / 2) - Math.floor(msg.frame[0].length/2);
    const obj_min_y = Math.floor(canvas_tile_height / 2) - Math.floor(msg.frame.length/2);
    for (let y=0; y<msg.frame.length; y++) {
      const row = msg.frame[y];
      for (let x=0; x<row.length; x++) {
        const cell = row[x];
        const in_fov = cell[0];
        const [target_x, target_y] = [(x + obj_min_x) * tilesize, (y + obj_min_y) * tilesize];
        if (!in_fov) {
          continue;
        }

        const tile_index = cell[1];
        if (tile_index > 0) {
          GfxUtil.drawTile(ctx, target_x, target_y, tile_index, tilesize);
        }

        for (let i=2; i<row[x].length; i++) {
          const obj_index = cell[i];
          if (obj_index >= 0)
            GfxUtil.drawTile(ctx, target_x, target_y, obj_index, tilesize, tilesize);
        }
      }
    }
  }

  static renderFOV(ctx: CanvasRenderingContext2D, msg: FrameUpdateMessage) {

    if (!DataStore.instance.tileset)
      return;

    const orig_tilesize = DataStore.instance.tileset.tilesize;
    const tilesize = orig_tilesize * DataStore.instance.scale; // scaled

    const canvas_width = ctx.canvas.clientWidth;
    const canvas_height = ctx.canvas.clientHeight;

    const canvas_tile_width = Math.floor(canvas_width / tilesize);
    const canvas_tile_height = Math.floor(canvas_height / tilesize);

    const map_min_x = msg.x - Math.floor(canvas_tile_width / 2); // index space
    const map_min_y = msg.y - Math.floor(canvas_tile_height / 2);

    const frame_min_x = msg.x - Math.floor(msg.frame[0].length/2);
    const frame_min_y = msg.y - Math.floor(msg.frame.length/2);
    const frame_max_x = msg.x + Math.floor(msg.frame[0].length/2);
    const frame_max_y = msg.y + Math.floor(msg.frame.length/2);

    // Render FOV
    for (let y=0; y<canvas_tile_height; y++) {
      const y_idx = map_min_y + y;
      for (let x=0; x<canvas_tile_width; x++) {
        const x_idx = map_min_x + x;
        const in_range = (
          x_idx >= frame_min_x &&
          x_idx < frame_max_x &&
          y_idx >= frame_min_y &&
          y_idx < frame_max_y
        );
        const [target_x, target_y] = [x * tilesize, y * tilesize];

        if (!in_range) {
          GfxUtil.fillTile(ctx, target_x, target_y, "rgba(0, 0, 0, .5)");
        }
      }
    }

    const obj_min_x = Math.floor(canvas_tile_width / 2) - Math.floor(msg.frame[0].length/2);
    const obj_min_y = Math.floor(canvas_tile_height / 2) - Math.floor(msg.frame.length/2);
    for (let y=0; y<msg.frame.length; y++) {
      const row = msg.frame[y];
      for (let x=0; x<row.length; x++) {
        const cell = row[x];
        const in_fov = cell[0];
        if (in_fov) {
          continue;
        }
        const [target_x, target_y] = [(x + obj_min_x) * tilesize, (y + obj_min_y) * tilesize];
        GfxUtil.fillTile(ctx, target_x, target_y, "rgba(0, 0, 0, .5)");
      }
    }
  }

  static renderUI(ctx: CanvasRenderingContext2D, clicked: Position | null) {

    if (!DataStore.instance.tileset)
      return;

    const orig_tilesize = DataStore.instance.tileset.tilesize;
    const tilesize = orig_tilesize * DataStore.instance.scale; // scaled

    if (clicked) {
      const [clickedX, clickedY] = clicked;
      const [target_x, target_y] = [
        clickedX - Math.floor(tilesize/2),
        clickedY - Math.floor(tilesize/2),
      ];

      var grd = ctx.createRadialGradient(target_x, target_y, 0, target_x, target_y, tilesize);
      grd.addColorStop(0, "rgba(200, 0, 0, .5)");
      grd.addColorStop(1, "rgba(200, 0, 0, 0)");

      // Fill with gradient
      ctx.fillStyle = grd;
      ctx.fillRect(target_x - tilesize, target_y - tilesize, 2 * tilesize, 2 * tilesize);
    }
  }

  static renderMap(ctx: CanvasRenderingContext2D, msg: FrameUpdateMessage, clicked: Position|null) {
    MapRenderer.renderObjects(ctx, msg);
    MapRenderer.renderFOV(ctx, msg);
    MapRenderer.renderUI(ctx, clicked);
  }

  static clearMap(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  static redrawMiniMap(ctx: CanvasRenderingContext2D, map: Map, scale: number) {
    if (!DataStore.instance.tileset)
      return;

    const data = map.getRawData();
    for (let y = 0; y < data.length; y++) {
      const row = data[y];
      for (let x = 0; x < row.length; x++) {
        const cell = data[y][x];
        const idx = cell ? cell[1] : -1;
        const color = idx >= 0 ? DataStore.instance.tileset.tilemap[idx][1] : "black";
        const cx = x * scale;
        const cy = y * scale;
        ctx.fillStyle = color;
        ctx.fillRect(cx, cy, scale, scale);
      }
    }
  }

  static renderMiniMap(ctx: CanvasRenderingContext2D, scale: number, frame: FrameUpdateMessage) {
    if (!DataStore.instance.tileset)
      return;

    for (let y=0; y<frame.frame.length; y++) {
      const row = frame.frame[y];
      for (let x=0; x<row.length; x++) {
        const idx = frame.frame[y][x][1];
        const cx = ((frame.x + x) - Math.floor(row.length/2)) * scale;
        const cy = ((frame.y + y) - Math.floor(frame.frame.length/2)) * scale;
        if (idx >= 0) {
          const color = DataStore.instance.tileset.tilemap[idx][1];
          ctx.fillStyle = color;
          ctx.fillRect(cx, cy, scale, scale);
        }
      }
    }
  }

  static redrawMap(ctx: CanvasRenderingContext2D, map: Map) {
    if (!DataStore.instance.tileset)
      return;

    const orig_tilesize = DataStore.instance.tileset.tilesize;
    const tilesize = orig_tilesize * DataStore.instance.scale; // scaled
    const data = map.getRawData();
    for (let y = 0; y < data.length; y++) {
      const row = data[y];
      for (let x = 0; x < row.length; x++) {
        const tile = row && row[x] ? row[x] : null;
        const tile_index = tile ? tile[1] : -1;
        const [target_x, target_y] = [x * tilesize, y * tilesize];
        if (tile_index > 0) {
          GfxUtil.drawTile(ctx, target_x, target_y, tile_index);
        } else {
          ctx.fillStyle = "black";
          ctx.fillRect(target_x, target_y, tilesize, tilesize);
        }
      }
    }
  }
}
