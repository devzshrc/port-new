import { accessibilityRules, colourTokens, motionTokens } from "../content";
import "./design-system.css";

/** The page body for /design-system. The values here mirror the stylesheet; update both when a token changes. */
export function DesignSystemContent() {
  return <>
    <header className="project-intro">
      <h1>Design system</h1>
      <p>The colours, type, motion and accessibility rules behind this site.</p>
    </header>

    <section className="ds-section">
      <h2 className="section-title">Colour</h2>
      <ul className="ds-list ds-swatches">
        {colourTokens.map(color => <li key={color.token}>
          <span className="ds-swatch" style={{ background: color.value }} aria-hidden="true" />
          <div>
            <p className="ds-swatch-name">{color.name}</p>
            <p className="ds-meta"><code>{color.token}</code> · {color.value}</p>
          </div>
        </li>)}
      </ul>
    </section>

    <section className="ds-section">
      <h2 className="section-title">Type</h2>
      <div className="ds-stack">
        <p className="ds-type-display">Name, 24px Schibsted Grotesk, medium, −2.5% tracking</p>
        <p className="ds-type-title">Page title, 26–32px, medium</p>
        <p className="ds-type-body">Body text, 16px with a 1.6 line height, in one 672px column.</p>
        <p className="ds-type-small">Small text, 13–14px, for captions, card labels and footers.</p>
        <p className="ds-type-label">Section label, 14px system mono, uppercase</p>
      </div>
    </section>

    <section className="ds-section">
      <h2 className="section-title">Components</h2>
      <div className="ds-stack">
        <div className="ds-row">
          <a className="button-primary" href="/#contact">Primary button</a>
          <a className="button-secondary" href="/#work">Secondary button</a>
        </div>
        <p className="ds-meta">Buttons are 36px tall with an 8px radius. Cards are white, 12px radius, with a layered shadow that deepens on hover. Icon tiles use a vertical gradient with an inset, offset ring. Links use a dotted underline. Presses scale to 97%.</p>
      </div>
    </section>

    <section className="ds-section">
      <h2 className="section-title">Motion</h2>
      <ul className="ds-list">
        {motionTokens.map(motion => <li key={motion.token}><code>{motion.token}</code> {motion.value}. {motion.use}.</li>)}
      </ul>
    </section>

    <section className="ds-section">
      <h2 className="section-title">Accessibility</h2>
      <ul className="ds-list">
        {accessibilityRules.map(rule => <li key={rule}>{rule}</li>)}
      </ul>
    </section>
  </>;
}
