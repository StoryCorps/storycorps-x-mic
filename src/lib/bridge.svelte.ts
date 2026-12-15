/**
 * Enter-progress on `#typology` by which card reveals should be fully opaque.
 * Keep in sync with Section3 `REVEAL_AT + card offset + REVEAL_SPAN` (~0.28+0.1+0.22).
 */
export const CARDS_REVEAL_DONE = 0.6;

/** Pin fraction through `#typology` for a comfortable pre-interaction rest scroll. */
const REST_PIN_FRACTION = 0.4;

/** Smooth-scroll typology to a fully-visible rest position (cards revealed). */
export function scrollToTypologyRest() {
	const typ = document.getElementById('typology');
	if (!typ) return;

	const vh = window.innerHeight;
	const y = window.scrollY;
	const range = Math.max(1, typ.offsetHeight - vh);
	const typDocTop = typ.getBoundingClientRect().top + y;

	const revealDonePin = Math.max(0, CARDS_REVEAL_DONE * (range + vh) - vh);
	const restByFraction = range * REST_PIN_FRACTION;
	const target = typDocTop + Math.max(revealDonePin, restByFraction);

	if (Math.abs(y - target) > 12) {
		window.scrollTo({ top: target, behavior: 'smooth' });
	}
}