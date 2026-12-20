import { useState } from 'react'
import INaturalistCard from '../components/INaturalistCard'

function Explore() {
  const [searchText, setSearchText] = useState("")
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function searchObservations() {
    if (searchText.trim() === "") {
      setError("Please enter a species name.")
      return
    }

    setLoading(true)
    setError("")
    setResults([])

    try {
      const url =
        "https://api.inaturalist.org/v1/observations" +
        "?taxon_name=" + encodeURIComponent(searchText.trim()) +
        "&photos=true" +
        "&per_page=12"

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error("Failed to fetch observations.")
      }

      const data = await response.json()

      setResults(data.results)

      if (data.results.length === 0) {
        setError("No observations found.")
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    searchObservations()
  }

  return (
    <main className="page">

      <h1>🔍 Explore Biodiversity</h1>

      <p>
        Search for species using real-world observations
        from iNaturalist.
      </p>

      <form
        className="search-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Enter a species name..."
          value={searchText}
          onChange={(event) =>
            setSearchText(event.target.value)
          }
        />

        <button
          className="primary-button"
          type="submit"
          disabled={loading}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {loading && (
        <p>Loading observations...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {results.length > 0 && (
        <p>{results.length} observations found</p>
      )}

      <div className="observation-grid">
        {results.map((observation) => (
          <INaturalistCard
            key={observation.id}
            observation={observation}
          />
        ))}
      </div>

    </main>
  )
}

export default Explore