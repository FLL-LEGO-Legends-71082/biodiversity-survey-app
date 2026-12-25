import { Link } from 'react-router-dom'

function Home() {

  return (
    <main className="page">

      <section className="hero">

        <h1>
          🌿 BioScout
        </h1>

        <h2>
          Biodiversity Survey Assistant
        </h2>

        <p>
          Discover, document, and understand
          biodiversity around you.
        </p>

        <div className="hero-buttons">

          <Link to="/survey">
            <button className="primary-button">
              Start Survey
            </button>
          </Link>

          <Link to="/explore">
            <button className="primary-button">
              Explore Species
            </button>
          </Link>

          <Link to="/tracking">
            <button className="primary-button">
              Species Coverage Survey
            </button>
          </Link>

        </div>

      </section>

    </main>
  )
}

export default Home