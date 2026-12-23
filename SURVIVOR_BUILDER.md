# Survivor Builder

Open `survivor-builder.html` locally or at the published game site and use the Survivor Builder link in the main-menu footer.

1. Upload a survivor portrait. The tool center-crops it to a crisp 128 × 128 PNG.
2. Enter the survivor's name, role, rarity, deployment scrap cost, base damage, range, attack interval, description, and upgrade labels. These are base values: the live game applies the current `rarity-v2` rarity, upgrade, and mode balance layer on top of them.
3. Choose **Add to Roster Package** for each survivor.
4. Download `custom-survivors.js` and upload it to the repository root, replacing the existing file.
5. Once GitHub Pages updates, reload the game. The custom survivors appear in the squad picker, profile portrait choices, and game roster.

The builder package is saved in the current browser. Use **Import Package** to continue from an exported `custom-survivors.js` on another device. To remove a survivor from the game, remove it from the package and export the updated file again.

Custom survivors use the standard projectile attack. The game applies its standard rarity scaling, three-level stat scaling, and uses the entered upgrade labels. Re-exporting the package will not replace those runtime balance rules. Unique combat behavior such as explosions, burning, or multi-target attacks still needs a code change.
