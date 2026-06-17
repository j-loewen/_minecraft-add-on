import { ItemStack } from "@minecraft/server";

export class ItemUtils {
    public static addLore(item: ItemStack, lore: string, prefix?: string): void {
        let existingLore = item.getLore();

        if (prefix) {
            existingLore = existingLore.filter((line) => !line.startsWith(`${prefix}:`));
        }

        existingLore.push(prefix ? `${prefix}: ${lore}` : lore);

        item.setLore(existingLore);
    }
}
