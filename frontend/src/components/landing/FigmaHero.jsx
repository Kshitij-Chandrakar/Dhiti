import Frame54 from './Frame54'
import readerFigure from './Frame54/reader-figure.png'

export function FigmaHero() {
  return (
    <section className="figma-frame54-hero">
      <div className="figma-frame54-stage">
        <div className="figma-frame54-canvas figma-frame54-root">
          <Frame54 />
        </div>
      </div>
      <img className="figma-frame54-reader" src={readerFigure} alt="" />
    </section>
  )
}
