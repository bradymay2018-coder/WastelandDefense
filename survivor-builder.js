(() => {
    "use strict";

    const STORAGE_KEY = "wastelandDefense.customSurvivors.v1";
    // Keep this in sync with the runtime balance layer in game.js. The
    // exported package stores base inputs; game.js applies the live rarity,
    // upgrade, and mode tuning when the survivor is played.
    const balanceConfig = window.WD_SURVIVOR_BALANCE || {
        version: "rarity-v2",
        rarityRules: {
            common: { cost: [50, 120], damage: [4, 24], range: [70, 190], fireRate: [0.55, 2.8] },
            uncommon: { cost: [90, 170], damage: [5, 30], range: [70, 220], fireRate: [0.5, 2.8] },
            rare: { cost: [140, 260], damage: [6, 38], range: [70, 260], fireRate: [0.45, 3.0] },
            legendary: { cost: [190, 420], damage: [8, 48], range: [60, 280], fireRate: [0.4, 3.2] }
        }
    };
    const BALANCE_PROFILE = balanceConfig.version;
    const BUILTIN_IDS = new Set(["mason", "james", "cody", "britney", "zach", "brady"]);
    const form = document.getElementById("survivorBuilderForm");
    const nameInput = document.getElementById("builderName");
    const idInput = document.getElementById("builderId");
    const portraitInput = document.getElementById("builderPortrait");
    const portraitStyleInput = document.getElementById("builderPortraitStyle");
    const mysteryBoxOnlyInput = document.getElementById("builderMysteryBoxOnly");
    const portraitPreview = document.getElementById("builderPortraitPreview");
    const packageList = document.getElementById("builderPackageList");
    const packageCount = document.getElementById("builderPackageCount");
    const builderStatus = document.getElementById("builderStatus");
    const packageStatus = document.getElementById("builderPackageStatus");
    let portraitData = "";
    let modelData = "";
    let portraitFile = null;
    let packageItems = loadPackage();
    let idWasEdited = false;
    let editingId = null;

    function setStatus(element, message, error = false) {
        element.textContent = message;
        element.classList.toggle("error", error);
    }

    function slugify(value) {
        return String(value || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 24);
    }

    // Keep hand-authored recruits inside the same readable power band as the
    // built-in roster.  The bounds are intentionally generous within each
    // rarity, but prevent a low-cost survivor from becoming an accidental
    // all-purpose legendary.
    const rarityBalanceRules = balanceConfig.rarityRules;

    function clampToRange(value, [minimum, maximum]) {
        return Math.min(maximum, Math.max(minimum, value));
    }

    function normalizeEntry(raw) {
        const id = slugify(raw?.id);
        if (!raw || !/^[a-z0-9_-]{2,24}$/.test(id) || BUILTIN_IDS.has(id)) {
            throw new Error("A survivor has an invalid ID or uses a built-in ID.");
        }
        if (typeof raw.portraitData !== "string" || !raw.portraitData.startsWith("data:image/png;base64,")) {
            throw new Error(`${id} needs a PNG portrait.`);
        }
        const rarity = ["common", "uncommon", "rare", "legendary"].includes(raw.rarity) ? raw.rarity : "common";
        const balance = rarityBalanceRules[rarity];
        const upgrades = Array.from({ length: 3 }, (_, index) => ({
            // Levels 1 and 2 may intentionally have no label. The game will
            // show its generic level text for those upgrades; level 3 keeps a
            // useful fallback name if none is supplied.
            name: String(raw.upgrades?.[index]?.name || (index === 2 ? "SIGNATURE UPGRADE" : "")).slice(0, 28).toUpperCase(),
            description: String(raw.upgrades?.[index]?.description || "Improves this survivor's combat performance.").slice(0, 120)
        }));
        return {
            id,
            balanceProfile: BALANCE_PROFILE,
            name: String(raw.name || "New Survivor").trim().slice(0, 28),
            role: String(raw.role || "RIFLE").trim().slice(0, 30).toUpperCase(),
            rarity,
            cost: Math.round(clampToRange(Number(raw.cost) || balance.cost[0], balance.cost)),
            damage: clampToRange(Number(raw.damage) || balance.damage[0], balance.damage),
            range: Math.round(clampToRange(Number(raw.range) || 100, balance.range)),
            fireRate: Number(clampToRange(Number(raw.fireRate) || 1, balance.fireRate).toFixed(2)),
            description: String(raw.description || "A custom survivor ready for the wasteland.").trim().slice(0, 120),
            portraitData: raw.portraitData,
            modelData: typeof raw.modelData === "string" && raw.modelData.startsWith("data:image/png;base64,")
                ? raw.modelData
                : "",
            mysteryBoxOnly: raw.mysteryBoxOnly === true,
            upgrades
        };
    }

    function loadPackage() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(parsed) ? parsed.map(normalizeEntry) : [];
        } catch {
            return [];
        }
    }

    function savePackage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(packageItems));
    }

    function renderPackage() {
        packageList.replaceChildren();
        packageCount.textContent = String(packageItems.length);
        packageItems.forEach(entry => {
            const row = document.createElement("div");
            row.className = "builder-package-item";
            const summary = document.createElement("span");
            summary.textContent = `${entry.name} · ${entry.rarity.toUpperCase()} · ${entry.id}`;
            const edit = document.createElement("button");
            edit.type = "button";
            edit.textContent = "EDIT";
            edit.setAttribute("aria-label", `Edit ${entry.name}`);
            edit.addEventListener("click", () => loadEntryForEdit(entry));
            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "REMOVE";
            remove.setAttribute("aria-label", `Remove ${entry.name} from package`);
            remove.addEventListener("click", () => {
                packageItems = packageItems.filter(item => item.id !== entry.id);
                try {
                    savePackage();
                    renderPackage();
                    setStatus(packageStatus, `${entry.name.toUpperCase()} REMOVED FROM LOCAL PACKAGE.`);
                } catch {
                    setStatus(packageStatus, "COULD NOT SAVE THE PACKAGE IN THIS BROWSER.", true);
                }
            });
            row.append(summary, edit, remove);
            packageList.append(row);
        });
        document.getElementById("builderExportButton").disabled = packageItems.length === 0;
    }

    function loadEntryForEdit(entry) {
        editingId = entry.id;
        nameInput.value = entry.name;
        idInput.value = entry.id;
        document.getElementById("builderRole").value = entry.role;
        document.getElementById("builderRarity").value = entry.rarity;
        document.getElementById("builderCost").value = entry.cost;
        document.getElementById("builderDamage").value = entry.damage;
        document.getElementById("builderRange").value = entry.range;
        document.getElementById("builderFireRate").value = entry.fireRate;
        document.getElementById("builderDescription").value = entry.description;
        mysteryBoxOnlyInput.checked = entry.mysteryBoxOnly === true;
        portraitStyleInput.value = entry.modelData ? "model" : "portrait";
        portraitData = entry.portraitData;
        modelData = entry.modelData || "";
        portraitFile = null;
        portraitPreview.src = portraitData;
        entry.upgrades.forEach((upgrade, index) => {
            document.getElementById(`builderUpgrade${index + 1}`).value = upgrade.name;
            document.getElementById(`builderUpgradeDesc${index + 1}`).value = upgrade.description;
        });
        idWasEdited = true;
        document.getElementById("builderSubmitButton").textContent = "SAVE SURVIVOR CHANGES";
        updatePreviewText();
        setStatus(builderStatus, `${entry.name.toUpperCase()} LOADED FOR EDITING.`);
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function updatePreviewText() {
        document.getElementById("builderPreviewName").textContent = nameInput.value.trim() || "NEW SURVIVOR";
        document.getElementById("builderPreviewRole").textContent =
            document.getElementById("builderRole").value.trim().toUpperCase() || "WEAPON / ROLE";
        document.getElementById("builderPreviewRarity").textContent =
            document.getElementById("builderRarity").value.toUpperCase();
    }

    nameInput.addEventListener("input", () => {
        if (!idWasEdited) idInput.value = slugify(nameInput.value);
        updatePreviewText();
    });
    idInput.addEventListener("input", () => {
        idWasEdited = idInput.value.length > 0;
        idInput.value = slugify(idInput.value);
    });
    ["builderRole", "builderRarity"].forEach(id => {
        document.getElementById(id).addEventListener("input", updatePreviewText);
    });

    function processPortraitFile(file) {
        if (!file) return;
        if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 8 * 1024 * 1024) {
            portraitInput.value = "";
            setStatus(builderStatus, "UPLOAD A PNG, JPG OR WEBP UNDER 8 MB.", true);
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => setStatus(builderStatus, "COULD NOT READ THAT IMAGE FILE.", true);
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => setStatus(builderStatus, "THAT IMAGE COULD NOT BE OPENED.", true);
            image.onload = () => {
                if (portraitStyleInput.value === "model") {
                    const modelCanvas = document.createElement("canvas");
                    modelCanvas.width = image.naturalWidth;
                    modelCanvas.height = image.naturalHeight;
                    const modelContext = modelCanvas.getContext("2d");
                    modelContext.imageSmoothingEnabled = false;
                    modelContext.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight);
                    modelData = modelCanvas.toDataURL("image/png");
                } else {
                    modelData = "";
                }
                const side = Math.min(image.naturalWidth, image.naturalHeight);
                let sourceX = Math.floor((image.naturalWidth - side) / 2);
                let sourceY = Math.floor((image.naturalHeight - side) / 2);
                let sourceWidth = side;
                let sourceHeight = side;
                if (portraitStyleInput.value === "model") {
                    // Match the tight built-in model portraits: center on the
                    // face and keep only the head-and-shoulders portion of a
                    // full-body sprite.
                    sourceWidth = Math.max(1, Math.floor(side * 0.45));
                    sourceHeight = Math.max(1, Math.floor(side * 0.44));
                    sourceX = Math.floor((image.naturalWidth - sourceWidth) / 2);
                    // Transparent model sprites often include a few blank rows
                    // above the head. Find the first visible row so the face
                    // touches the top of the exported portrait.
                    const boundsCanvas = document.createElement("canvas");
                    boundsCanvas.width = image.naturalWidth;
                    boundsCanvas.height = image.naturalHeight;
                    const boundsContext = boundsCanvas.getContext("2d", { willReadFrequently: true });
                    boundsContext.clearRect(0, 0, boundsCanvas.width, boundsCanvas.height);
                    boundsContext.drawImage(image, 0, 0);
                    const pixels = boundsContext.getImageData(0, 0, boundsCanvas.width, boundsCanvas.height).data;
                    let firstVisibleRow = image.naturalHeight;
                    for (let y = 0; y < image.naturalHeight && firstVisibleRow === image.naturalHeight; y++) {
                        for (let x = 0; x < image.naturalWidth; x++) {
                            if (pixels[(y * image.naturalWidth + x) * 4 + 3] > 12) {
                                firstVisibleRow = y;
                                break;
                            }
                        }
                    }
                    sourceY = Math.min(firstVisibleRow, Math.max(0, image.naturalHeight - sourceHeight));
                }
                const canvas = document.createElement("canvas");
                canvas.width = 128;
                canvas.height = 128;
                const context = canvas.getContext("2d");
                context.imageSmoothingEnabled = false;
                context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, 128, 128);
                portraitData = canvas.toDataURL("image/png");
                portraitPreview.src = portraitData;
                setStatus(builderStatus, portraitStyleInput.value === "model"
                    ? "MODEL READY · FACE AND SHOULDERS CROPPED TO 128 × 128 PNG."
                    : "PORTRAIT READY · CROPPED TO 128 × 128 PNG.");
            };
            image.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    }

    portraitInput.addEventListener("change", () => {
        portraitFile = portraitInput.files?.[0] || null;
        processPortraitFile(portraitFile);
    });
    portraitStyleInput.addEventListener("change", () => {
        if (portraitFile) processPortraitFile(portraitFile);
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (!portraitData) {
            setStatus(builderStatus, "UPLOAD A PORTRAIT BEFORE ADDING THE SURVIVOR.", true);
            return;
        }
        const entry = normalizeEntry({
            id: idInput.value,
            name: nameInput.value,
            role: document.getElementById("builderRole").value,
            rarity: document.getElementById("builderRarity").value,
            cost: document.getElementById("builderCost").value,
            damage: document.getElementById("builderDamage").value,
            range: document.getElementById("builderRange").value,
            fireRate: document.getElementById("builderFireRate").value,
            description: document.getElementById("builderDescription").value,
            portraitData,
            modelData,
            mysteryBoxOnly: mysteryBoxOnlyInput.checked,
            upgrades: [1, 2, 3].map(level => ({
                name: document.getElementById(`builderUpgrade${level}`).value,
                description: document.getElementById(`builderUpgradeDesc${level}`).value
            }))
        });
        if (packageItems.some(item => item.id === entry.id && item.id !== editingId)) {
            setStatus(builderStatus, "THAT ID IS ALREADY IN THE PACKAGE. REMOVE IT OR CHOOSE A NEW ID.", true);
            return;
        }
        const wasEditing = Boolean(editingId);
        const previousPackageItems = packageItems;
        if (wasEditing) {
            packageItems = packageItems.map(item => item.id === editingId ? entry : item);
        } else {
            packageItems.push(entry);
        }
        try {
            savePackage();
        } catch {
            if (wasEditing) {
                packageItems = previousPackageItems;
                setStatus(builderStatus, "BROWSER STORAGE IS FULL. THE EXISTING SURVIVOR WAS NOT CHANGED.", true);
            } else {
                packageItems.pop();
                setStatus(builderStatus, "BROWSER STORAGE IS FULL. EXPORT THE PACKAGE OR REMOVE A SURVIVOR FIRST.", true);
            }
            return;
        }
        editingId = null;
        document.getElementById("builderSubmitButton").textContent = "ADD TO ROSTER PACKAGE";
        renderPackage();
        setStatus(builderStatus, wasEditing
            ? `${entry.name.toUpperCase()} UPDATED. DOWNLOAD THE PACKAGE WHEN READY.`
            : `${entry.name.toUpperCase()} ADDED. DOWNLOAD THE PACKAGE WHEN READY.`);
    });

    document.getElementById("builderResetButton").addEventListener("click", () => {
        form.reset();
        portraitData = "";
        modelData = "";
        portraitFile = null;
        editingId = null;
        portraitPreview.removeAttribute("src");
        document.getElementById("builderSubmitButton").textContent = "ADD TO ROSTER PACKAGE";
        idWasEdited = false;
        updatePreviewText();
        setStatus(builderStatus, "FORM CLEARED.");
    });

    document.getElementById("builderExportButton").addEventListener("click", () => {
        if (!packageItems.length) return;
        const contents = `// Generated by survivor-builder.html. Add this file to the game repository.\n// Base stats use ${BALANCE_PROFILE}; game.js applies the live rarity and upgrade balance layer at runtime.\nwindow.WD_CUSTOM_SURVIVORS = ${JSON.stringify(packageItems, null, 2)};\n`;
        const blob = new Blob([contents], { type: "text/javascript" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "custom-survivors.js";
        link.click();
        URL.revokeObjectURL(url);
        setStatus(packageStatus, "DOWNLOADED custom-survivors.js · UPLOAD IT TO THE REPOSITORY ROOT.");
    });

    const importFile = document.getElementById("builderImportFile");
    document.getElementById("builderImportButton").addEventListener("click", () => importFile.click());
    importFile.addEventListener("change", async () => {
        const file = importFile.files?.[0];
        if (!file) return;
        try {
            const source = await file.text();
            const match = source.match(/window\.WD_CUSTOM_SURVIVORS\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
            if (!match) throw new Error("This file isn't a Survivor Builder package.");
            const incoming = JSON.parse(match[1]);
            if (!Array.isArray(incoming)) throw new Error("The package roster isn't valid.");
            const normalized = incoming.map(normalizeEntry);
            if (new Set(normalized.map(entry => entry.id)).size !== normalized.length) {
                throw new Error("The package contains duplicate IDs.");
            }
            packageItems = normalized;
            savePackage();
            renderPackage();
            setStatus(packageStatus, `IMPORTED ${packageItems.length} CUSTOM SURVIVORS.`);
        } catch (error) {
            setStatus(packageStatus, error.message || "COULD NOT IMPORT THAT PACKAGE.", true);
        } finally {
            importFile.value = "";
        }
    });

    document.getElementById("builderClearPackageButton").addEventListener("click", () => {
        if (!packageItems.length || !window.confirm("Clear all survivors from this browser's local builder package?")) return;
        packageItems = [];
        try {
            savePackage();
            renderPackage();
            setStatus(packageStatus, "LOCAL PACKAGE CLEARED.");
        } catch {
            setStatus(packageStatus, "COULD NOT CLEAR THE LOCAL PACKAGE.", true);
        }
    });

    updatePreviewText();
    renderPackage();
})();
