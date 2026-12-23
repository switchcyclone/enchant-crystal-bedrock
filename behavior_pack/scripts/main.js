import { world, system, EquipmentSlot, ItemStack } from "@minecraft/server";

world.afterEvents.itemUse.subscribe((event) => {
  const player = event.source;
  const item = event.itemStack;
  if (item.typeId !== "crystal:enchant_crystal") return;
  if (!player.isSneaking) {
    player.sendMessage("§eSNEAK + USE the crystal to boost your mainhand item!");
    return;
  }
  const equip = player.getComponent("minecraft:equippable");
  if (!equip) return;
  const mainhand = equip.getEquipment(EquipmentSlot.Mainhand);
  const offhand = equip.getEquipment(EquipmentSlot.Offhand);
  let target = mainhand;
  if (!target || target.typeId === "crystal:enchant_crystal") {
    player.sendMessage("§cHold the item you want to enchant in your MAIN HAND!");
    return;
  }
  const enchantable = target.getComponent("minecraft:enchantable");
  if (!enchantable) {
    player.sendMessage("§cThat item can't be enchanted!");
    return;
  }
  const enchants = enchantable.getEnchantments();
  if (enchants.length === 0) {
    player.sendMessage("§cThat item has no enchantments to boost!");
    return;
  }
  for (const ench of enchants) {
    enchantable.removeEnchantment(ench.type);
    enchantable.addEnchantment({ type: ench.type, level: ench.level + 2 });
  }
  equip.setEquipment(EquipmentSlot.Mainhand, target);
  if (offhand && offhand.typeId === "crystal:enchant_crystal") {
    if (offhand.amount > 1) {
      offhand.amount -= 1;
      equip.setEquipment(EquipmentSlot.Offhand, offhand);
    } else {
      equip.setEquipment(EquipmentSlot.Offhand, undefined);
    }
  }
  player.sendMessage("§a✨ Enchantments boosted by +2! Limits broken!");
  world.playSound("random.levelup", player.location);
});