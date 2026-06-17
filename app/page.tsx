export default function Home() {
  return (
    <>
      <div className="av-bg" />
      <div className="av-noise" />

      <nav className="av-nav">
        <div className="logo">
          <div className="logo-mark" />
          <span className="logo-text neon-cyan">ARCADE VAULT</span>
        </div>
        <div className="links">
          <a className="active">LIBRARY</a>
          <a>SALON</a>
          <a>PLAYER</a>
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <div className="coin" />
          <span>1,250</span>
        </div>
        <div className="auth-btn">
          <button className="btn ghost">SIGN IN</button>
        </div>
      </nav>

      <main className="av-main">
        <section className="av-hero fade-in">
          <h1>ARCADE VAULT</h1>
          <p className="sub">
            <span className="blink">&#x25B6;</span> INSERT COIN TO CONTINUE{" "}
            <span className="blink">&#x25C0;</span>
          </p>
        </section>

        <div className="av-filters">
          <div className="av-search">
            <span className="ico">&gt;_</span>
            <input type="text" placeholder="Search games..." />
          </div>
          <div className="av-chips">
            <button className="chip active">ALL</button>
            <button className="chip">ARCADE</button>
            <button className="chip">PUZZLE</button>
            <button className="chip">SHOOTER</button>
          </div>
        </div>

        <div className="av-grid">
          {["BRICKS", "TETRO", "SNAKE", "INVADERS", "ROKAS", "RANA"].map(
            (game) => (
              <div key={game} className="card fade-in">
                <div className="cover">
                  <div className={`cover-bg cover-${game.toLowerCase()}`} />
                  <span className="label">ARCADE</span>
                </div>
                <div className="meta">
                  <span className="title neon-cyan">{game}</span>
                  <span className="desc">Classic retro arcade game</span>
                </div>
                <div className="row">
                  <div className="score-badge">
                    TOP SCORE <b>9,999</b>
                  </div>
                  <button className="btn ghost">PLAY</button>
                </div>
              </div>
            )
          )}
        </div>
      </main>
    </>
  );
}
