import { Container, ItemStack, ItemType, ItemTypes } from "@minecraft/server";

export enum SlotFilterMode {
    Only,
    Exclude
}

export class ContainerUtils {
    private static _getItemStack(item: ItemStack | ItemType | string, amount: number = 1): ItemStack | undefined {
        if (item instanceof ItemType) {
            return new ItemStack(item, amount);
        } else if (typeof item === "string") {
            const itemType = ItemTypes.get(item);
            if (!itemType) return undefined;
            return new ItemStack(itemType, amount);
        } else if (item instanceof ItemStack) {
            return item;
        }

        return undefined;
    }

    public static setItem(container: Container, slot: number, item: ItemStack | ItemType | string | undefined, amount: number = 1): boolean {
        if (amount <= 0) return false;

        if (!item) {
            container.setItem(slot, undefined);
            return true;
        }

        const itemStack = ContainerUtils._getItemStack(item, amount);
        if (!itemStack) return false;

        container.setItem(slot, itemStack);
        return true;
    }

    public static getSlots(container: Container, preferredSlot?: number, slots: number[] = [], mode: SlotFilterMode = SlotFilterMode.Only): number[] {
        const res: number[] = [];

        for (let idx = 0; idx < (container.size || 36); idx++) {
            if (mode === SlotFilterMode.Only && slots.length > 0 && slots.indexOf(idx) === -1) continue;
            if (mode === SlotFilterMode.Exclude && slots.length > 0 && slots.indexOf(idx) !== -1) continue;

            if (preferredSlot !== undefined && idx === preferredSlot) {
                res.unshift(idx);
            } else {
                res.push(idx);
            }
        }

        return res;
    }

    public static getAmountOf(container: Container, item: ItemStack | ItemType | string, slots: number[] = []): number {
        const itemStack = ContainerUtils._getItemStack(item);
        if (!itemStack) return 0;

        let amount = 0;
        if (slots.length === 0) {
            slots = ContainerUtils.getSlots(container);
        }

        for (const slot of slots) {
            if (slot < 0 || slot >= (container.size || 36)) continue;

            const stack = container.getItem(slot);
            if (!stack || stack.type.id !== itemStack.type.id) continue;

            amount += stack.amount;
        }

        return amount;
    }

    public static findItem(container: Container, item: ItemStack | ItemType | string, slots: number[] = []): number | undefined {
        const itemStack = ContainerUtils._getItemStack(item);
        if (!itemStack) return undefined;

        if (slots.length === 0) {
            slots = ContainerUtils.getSlots(container);
        }

        for (const slot of slots) {
            if (slot < 0 || slot >= (container.size || 36)) continue;

            const stack = container.getItem(slot);
            if (!stack || stack.type.id !== itemStack.type.id) continue;

            return slot;
        }

        return undefined;
    }

    public static addItem(container: Container, item: ItemStack | ItemType | string, amount: number = 1): boolean {
        if (!item || amount <= 0) return false;
        const itemStack = ContainerUtils._getItemStack(item, amount);
        if (!itemStack) return false;

        container.addItem(itemStack);
        return true;
    }

    public static removeItem(container: Container, item: ItemStack | ItemType | string, amount: number = 1, slots: number[] = []): boolean {
        if (!item || amount <= 0) return false;
        const itemStack = ContainerUtils._getItemStack(item);
        if (!itemStack) return false;

        if (slots.length === 0) {
            slots = ContainerUtils.getSlots(container);
        }

        if (ContainerUtils.getAmountOf(container, itemStack, slots) < amount) return false;

        while (amount > 0) {
            const slot = ContainerUtils.findItem(container, item, slots);
            if (!slot) throw new Error("Unexpected error: Item not found in container");

            let stack = container.getItem(slot);
            if (!stack) throw new Error("Unexpected error: Item stack not found in container");

            if (stack.amount <= amount) {
                amount -= stack.amount;
                stack = undefined;
            } else {
                stack.amount -= amount;
                amount = 0;
            }

            ContainerUtils.setItem(container, slot, stack);
        }

        return true;
    }
}
