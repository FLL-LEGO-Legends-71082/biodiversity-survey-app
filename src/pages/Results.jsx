function Results({ observations }) {

  const totalObservations =
    observations.length

  return (
    <main className="page">

      <h1>📊 Survey Results</h1>

      <h2>
        {totalObservations}
      </h2>

      <p>
        Total Observations
      </p>

    </main>
  )
}

export default Results