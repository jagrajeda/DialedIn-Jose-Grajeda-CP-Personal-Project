import { useEffect, useId, useRef, useState } from 'react';

// Milliliters per US unit
const ML_PER_UNIT = {
  tsp: 4.92892,
  tbsp: 14.7868,
  fl_oz: 29.5735,
  cup: 236.588,
  ml: 1,
};

const UNIT_LABELS = {
  tsp: 'tsp (teaspoon)',
  tbsp: 'tbsp (tablespoon)',
  fl_oz: 'fl oz (fluid ounce)',
  cup: 'cup (US)',
  ml: 'mL (milliliter)',
};

// Unit order differs per mode so the most likely unit is first
const DOSE_UNITS = ['tsp', 'tbsp', 'fl_oz', 'cup', 'ml'];
const YIELD_UNITS = ['ml', 'fl_oz', 'cup', 'tsp', 'tbsp'];

// Approximate grams per tablespoon for dry coffee
const DRY_TYPES = {
  ground: { label: 'Ground coffee (~5.5 g/tbsp)', gPerTbsp: 5.5 },
  whole: { label: 'Whole bean (~5.2 g/tbsp)', gPerTbsp: 5.2 },
  instant: { label: 'Instant (~3.0 g/tbsp)', gPerTbsp: 3.0 },
};

const WATER_G_PER_ML = 1;

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function UnitConverterModal({ mode, onClose, onApply }) {
  const isDose = mode === 'dose';
  const fieldLabel = isDose ? 'Dose (g)' : 'Yield (g)';
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const dialogRef = useRef(null);
  const amountRef = useRef(null);

  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState(isDose ? 'tbsp' : 'ml');
  const [dryType, setDryType] = useState('ground');

  // Move focus into the dialog on open, and hand it back to the trigger on close
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    amountRef.current?.focus();
    return () => previouslyFocused?.focus?.();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
      return;
    }
    // Keep Tab / Shift+Tab inside the dialog
    if (e.key === 'Tab') {
      const items = dialogRef.current?.querySelectorAll(FOCUSABLE);
      if (!items || items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const amountNum = Number(amount);
  const hasAmount = amount !== '' && Number.isFinite(amountNum) && amountNum > 0;
  const ml = hasAmount ? amountNum * ML_PER_UNIT[unit] : 0;
  const gPerMl = isDose ? DRY_TYPES[dryType].gPerTbsp / ML_PER_UNIT.tbsp : WATER_G_PER_ML;
  const grams = hasAmount ? Math.round(ml * gPerMl * 10) / 10 : null;

  const units = isDose ? DOSE_UNITS : YIELD_UNITS;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        // Click-outside-to-close: only when the press starts on the backdrop itself
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
      >
        <div className="modal-header">
          <h2 id={titleId}>{isDose ? 'Dose: Volume to Grams' : 'Yield: Volume to Grams'}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close converter">
            ×
          </button>
        </div>

        <p className="hint">
          {isDose
            ? 'Dry coffee volume-to-weight is an approximation: roast density, grind size and settling all change the weight. A scale is always best.'
            : 'Liquid yield assumes about 1 g per mL (water). Brewed coffee is close, but a scale is always best.'}
        </p>

        <div className="modal-fields">
          <div className="field">
            <label htmlFor={`${baseId}-amount`}>Amount</label>
            <input
              id={`${baseId}-amount`}
              ref={amountRef}
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor={`${baseId}-unit`}>Unit</label>
            <select id={`${baseId}-unit`} value={unit} onChange={(e) => setUnit(e.target.value)}>
              {units.map((u) => (
                <option key={u} value={u}>
                  {UNIT_LABELS[u]}
                </option>
              ))}
            </select>
          </div>
          {isDose && (
            <div className="field">
              <label htmlFor={`${baseId}-dry`}>Coffee type</label>
              <select id={`${baseId}-dry`} value={dryType} onChange={(e) => setDryType(e.target.value)}>
                {Object.entries(DRY_TYPES).map(([key, t]) => (
                  <option key={key} value={key}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <p className="modal-result" role="status" aria-live="polite">
          {hasAmount ? (
            <>
              ≈ <strong>{grams} g</strong>
            </>
          ) : (
            <span className="hint">Enter an amount to see the approximate weight.</span>
          )}
        </p>

        <section className="modal-reference" aria-label="US quick reference">
          <h3>US Quick Reference</h3>
          <ul>
            <li>1 tsp ≈ 4.93 mL</li>
            <li>1 tbsp = 3 tsp ≈ 14.8 mL</li>
            <li>1 fl oz ≈ 29.6 mL</li>
            <li>1 cup = 8 fl oz ≈ 236.6 mL</li>
          </ul>
        </section>

        <div className="button-row modal-actions">
          <button
            type="button"
            className="btn-primary"
            disabled={!hasAmount}
            onClick={() => {
              onApply(String(grams));
              onClose();
            }}
          >
            Use in {fieldLabel}
          </button>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
