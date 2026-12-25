import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Survey from './pages/Survey'
import Explore from './pages/Explore'
import Results from './pages/Results'
import AddObservation from './pages/AddObservation' 
import About from './pages/About'
import Navigation from './components/Navigation'
import INaturalist from './pages/INaturalist'
import MapPage from './pages/MapPage'
import GPSTracker from './pages/GPSTracker'

import './App.css'
import { useState } from 'react'

function App() {
  
  const [observations, setObservations] = useState([])

  return (
    <BrowserRouter>
      
      <Navigation />
      
      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/survey"
          element={<Survey observations={observations} setObservations={setObservations} />}
        />
 
        <Route
          path="/explore"
          element={<Explore />}
        />

        <Route
          path="/results"
          element={<Results observations={observations} />}
        />
        {/*
        <Route
          path="/add"
          element={<AddObservation setObservations={setObservations} />}
        />

        <Route
          path="/inaturalist"
          element={<INaturalist />}
        />

        <Route
          path="/map"
          element={<MapPage observations={observations} />}
        />
        */}  
        <Route
          path="/tracking"
          element={<GPSTracker />}
        />
        <Route
          path="/about"
          element={<About />}
        />

      </Routes>

    </BrowserRouter>
  )
}

export default App