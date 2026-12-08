// @ts-check

/**
 * Hair accessories the player can recolour in the mirror. Hairstyles qualify when their
 * `type` contains the "ribbon" trait..
 *
 * When the colour is "custom", the filter is stored as a CSS filter string in
 * `V.hairAccessoryColourCustom` — the same mechanism clothes use (a garment's `.colourCustom`
 * string, e.g. "filter: hue-rotate(61deg) saturate(0.6016) brightness(3.08) contrast(1.46)
 * sepia(0)"), used by `getCustomClothesColourCanvasFilter()` for rendering.
 */
setup.hairAccessoryTypes = {
	"little doll": {
		name: "little doll ribbons",
		colours: ["black", "blue", "brown", "green", "pink", "purple", "red", "tangerine", "teal", "white", "yellow", "custom"],
	},
	"magical curls": {
		name: "magical curls ribbons",
		colours: ["black", "blue", "brown", "green", "pink", "purple", "red", "tangerine", "teal", "white", "yellow", "custom"],
	},
};

/** Default custom filter for the hair accessory, matches shop default. */
const HAIR_ACCESSORY_DEFAULT_CUSTOM_COLOUR = "filter: hue-rotate(61deg) saturate(0.6016) brightness(3.08) contrast(1.46) sepia(0)";

/**
 * Whether the given hairstyle has an accessory.
 *
 * @param {string} [hairtype]
 * @returns {boolean}
 */
function hasHairAccessory(hairtype = V.hairtype) {
	return !!setup.hairAccessoryTypes[hairtype];
}

DefineMacro("hasHairAccessory", hasHairAccessory);
window.hasHairAccessory = hasHairAccessory;

/**
 * Validates and assigns the hair accessory (ribbon) colour.
 *
 * @param {string} colour
 * @returns {boolean} whether the colour was applied
 */
function setHairAccessoryColour(colour) {
	if (typeof colour !== "string") return false;
	if (colour === "custom") {
		V.hairAccessoryColour = "custom";
		V.hairAccessoryColourCustom ??= HAIR_ACCESSORY_DEFAULT_CUSTOM_COLOUR;
		return true;
	}
	if (!Object.values(setup.hairAccessoryTypes).some(a => a.colours.includes(colour))) return false;

	V.hairAccessoryColour = colour;
	return true;
}

DefineMacro("setHairAccessoryColour", setHairAccessoryColour);
window.setHairAccessoryColour = setHairAccessoryColour;

/**
 * The hair accessory's custom colour filter string, in the same format as clothes' `.colourCustom`
 * (see `customColour()` in ui.js).
 *
 * @returns {string}
 */
function getHairAccessoryColourCustom() {
	V.hairAccessoryColourCustom ??= HAIR_ACCESSORY_DEFAULT_CUSTOM_COLOUR;
	return V.hairAccessoryColourCustom;
}
window.getHairAccessoryColourCustom = getHairAccessoryColourCustom;

/**
 * Creates the colour wheel for the hair accessory custom colour. Reuses the shop's iro.js picker
 * (`shopClothCustomColorWheel` in clothing-shop-v2.js) so the accessory gets the same picker as
 * clothes, but saves the result as the accessory's own CSS filter string in
 * `V.hairAccessoryColourCustom` instead of the shared `V.customColors` sliders.
 *
 * Should be refactored in the future.
 *
 * @returns {HTMLElement} container element to append into the page
 */
function createHairAccessoryColourWheel() {
	const container = document.createElement("label");
	const picker = new iro.ColorPicker(container, {
		width: adaptSliderWidth(),
		layout: [
			{ component: iro.ui.Slider, options: { sliderType: "hue" } },
			{ component: iro.ui.Slider, options: { sliderType: "saturation" } },
			{ component: iro.ui.Slider, options: { sliderType: "value" } },
		],
	});

	// Initialise the wheel from the saved filter string, defaulting to the shop's default custom colour.
	const saved = parseCSSFilter(getHairAccessoryColourCustom());
	const hsv = rgbToHsv(getCustomColourRGB(+saved[1], +saved[2], +saved[3], +saved[4], +saved[5]));

	picker.color.hue = hsv.h;
	picker.color.saturation = hsv.s;
	picker.color.value = hsv.v;
	picker.on(["color:init", "color:change"], function (colour) {
		const brightness = (colour.hsl.l * 4) / 100;
		V.hairAccessoryColourCustom = customColour(Math.round(colour.hue), (((colour.saturation * 32) / 100) * 4) / 100, brightness, 1.46, 0);
		if (V.hairAccessoryColour !== "custom") return;

		wikifier("updatesidebarimg");
		wikifier("hairGridRefresh");
	});
	return container;
}
window.createHairAccessoryColourWheel = createHairAccessoryColourWheel;

Macro.add("hairAccessoryCustomColourWheel", {
	handler() {
		const resp = createHairAccessoryColourWheel();
		this.output.append(resp.children[0]);
	},
});
