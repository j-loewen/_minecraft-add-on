import { Block, Dimension, Direction, Vector3 } from "@minecraft/server";
import { Vector3Utils } from "@minecraft/math";

export class BlockUtils {
    public static getPlacementLocation(location: Vector3, face: Direction): Vector3 {
        const { x, y, z } = location;

        switch (face) {
            case Direction.Up:
                return { x: x + 0.5, y: y + 1, z: z + 0.5 };
            case Direction.Down:
                return { x: x + 0.5, y: y - 1, z: z + 0.5 };
            case Direction.North:
                return { x: x + 0.5, y, z: z - 0.5 };
            case Direction.South:
                return { x: x + 0.5, y, z: z + 1.5 };
            case Direction.West:
                return { x: x - 0.5, y, z: z + 0.5 };
            case Direction.East:
                return { x: x + 1.5, y, z: z + 0.5 };
            default:
                return { x: x + 0.5, y: y + 1, z: z + 0.5 };
        }
    }

    public static findNearestBlock(dimension: Dimension, origin: Vector3, maxDistance: number, typeIds?: string[]): Block | undefined {
        const ox = Math.floor(origin.x);
        const oy = Math.floor(origin.y);
        const oz = Math.floor(origin.z);

        let nearest: Block | undefined;
        let nearestDist = Infinity;

        for (let x = ox - maxDistance; x <= ox + maxDistance; x++) {
            for (let y = oy - maxDistance; y <= oy + maxDistance; y++) {
                for (let z = oz - maxDistance; z <= oz + maxDistance; z++) {
                    const pos: Vector3 = { x, y, z };
                    const dist = Vector3Utils.distance(origin, pos);
                    if (dist > maxDistance) continue;

                    let block: Block | undefined;
                    try {
                        block = dimension.getBlock(pos);
                    } catch {
                        continue;
                    }

                    if (!block) continue;
                    if (typeIds && typeIds.indexOf(block.typeId) === -1) continue;

                    if (dist < nearestDist) {
                        nearestDist = dist;
                        nearest = block;
                    }
                }
            }
        }

        return nearest;
    }
}
