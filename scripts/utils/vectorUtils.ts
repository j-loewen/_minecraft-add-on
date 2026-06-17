import { Vector3 } from "@minecraft/server";
import { Vector3Utils } from "@minecraft/math";

export class VectorUtils {
    public static isInDistance(maxDistance: number, pos1: Vector3, pos2: Vector3): boolean {
        if (!Number.isFinite(maxDistance) || maxDistance < 0) return false;

        return Vector3Utils.distance(pos1, pos2) <= maxDistance;
    }

    public static isVector3(obj: any): boolean {
        return obj && typeof obj === "object" && typeof obj.x === "number" && typeof obj.y === "number" && typeof obj.z === "number";
    }
}
