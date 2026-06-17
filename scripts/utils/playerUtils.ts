import { Player, BlockRaycastOptions, Block, Direction, RawMessage, system } from "@minecraft/server";
import { EntityUtils } from "./entityUtils";
import { ContainerUtils } from "./containerUtils";

export class PlayerUtils extends EntityUtils {
    public static getLookingAt(player: Player, maxDistance: number = 5): { block: Block; face: Direction } | undefined {
        const raycastOptions: BlockRaycastOptions = {
            includeLiquidBlocks: true,
            includePassableBlocks: true,
            maxDistance: maxDistance
        };

        const raycastResult = player.getBlockFromViewDirection(raycastOptions);
        if (!raycastResult) return undefined;

        return { block: raycastResult.block, face: raycastResult.face };
    }

    public static setActionBar(player: Player, message: RawMessage | string): void {
        system.run(() => {
            player.onScreenDisplay.setActionBar(message);
        });
    }

    public static setTitle(player: Player, title: RawMessage | string): void {
        system.run(() => {
            player.onScreenDisplay.setTitle(title);
        });
    }

    public static consumeHeldItem(player: Player, itemTypeId: string): void {
        const container = EntityUtils.getInventory(player);
        if (!container) return;
        const slots = ContainerUtils.getSlots(container, player.selectedSlotIndex);
        ContainerUtils.removeItem(container, itemTypeId, 1, slots);
    }
}
