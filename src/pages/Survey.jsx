import ObservationForm
  from '../components/ObservationForm'

import ObservationCard
  from '../components/ObservationCard'

function Survey({
  observations,
  setObservations
}) {

  function addObservation(observation) {

    setObservations(
      (previousObservations) => [
        ...previousObservations,
        observation
      ]
    )
  }

  return (
    <main className="page">

      <h1>🔎 Biodiversity Survey</h1>

      <ObservationForm
        onAddObservation={addObservation}
      />

      <h2>
        Survey Observations
      </h2>

      <p>
        {observations.length} observations recorded
      </p>

      <div className="observation-grid">

        {observations.map((observation) => (

          <ObservationCard
            key={observation.id}
            observation={observation}
          />

        ))}

      </div>

    </main>
  )
}

export default Survey