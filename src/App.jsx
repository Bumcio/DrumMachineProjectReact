import { useState, useEffect, useRef } from 'react'
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Slider from '@mui/material/Slider';
import VolumeDown from '@mui/icons-material/VolumeDown';
import VolumeUp from '@mui/icons-material/VolumeUp';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import './App.css'

function App() {
  const [bpm, setBpm] = useState(130)
  const [playing, setPlaying] = useState(false)
  const [beat, setBeat] = useState(0)
  const [timeBeat, setTimeBeat] = useState(4)
  const [accent, setAccent] = useState(true)
  const [volume, setVolume] = useState(0.05)
  const audioContextRef = useRef(null)

  // dźwięk
  function playClick(currentBeat) {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);
    
    oscillator.frequency.value = currentBeat === 1 && accent === true ? 1200 : 1000;
    gainNode.gain.value = volume;
    
    oscillator.start();
    oscillator.stop(audioContextRef.current.currentTime + 0.05);
  }

  useEffect(() => {
    if (playing) {
      const intervalMs = 60000 / bpm;
      
      const timer = setInterval(() => {
        setBeat(prev => {
          const newBeat = (prev % timeBeat) + 1;
          playClick(newBeat);
          return newBeat;
        });
      }, intervalMs);
      
      return () => clearInterval(timer);
    }
  }, [playing, bpm, accent, volume, timeBeat]);

  return (
    <>
      <div className="header"></div>
      <div className="content">
        <h1>Metronome</h1>
        <p>BPM: {bpm}</p>
        <div className="sliderBox">
          <Stack spacing={2} direction="column">
            <Slider
              aria-label='BPM'
              value={bpm}
              min={40}
              max={220}
              onChange={(e, newValue) => setBpm(newValue)}
            />
            <Stack spacing={2} direction="row" sx={{ alignSelf:'center', alignItems: 'center', mb: 1, width: 600}}>
              <VolumeDown />
              <Slider
                size='small'
                aria-label='Volume'
                value={volume * 100}
                min={1}
                max={10}
                step={1}
                onChange={(e,newValue) => setVolume(newValue / 100)}
              />
              <VolumeUp />
              <FormControlLabel control={<Switch defaultChecked />} onChange={() => setAccent(!accent)} label="Accent" />

              <ButtonGroup variant="outlined" aria-label="Basic button group" sx={{width: 150}}>
                <Button onClick={() => setTimeBeat(3)}>3/4</Button>
                <Button onClick={() => setTimeBeat(4)}>4/4</Button>
                <Button onClick={() => setTimeBeat(5)}>5/4</Button>
                <Button onClick={() => setTimeBeat(6)}>6/4</Button>
              </ButtonGroup>

            </Stack>
          </Stack>
        </div>
        
        <Stack spacing={1} direction="row" sx={{justifyContent:'center', alignSelf:'center', alignItems: 'center', mb: 1}}>
          {Array.from({ length: timeBeat }, (_, index) => (
            index + 1 === beat ? (
              <RadioButtonCheckedIcon key={index} color="primary" />
            ) : (
              <RadioButtonUncheckedIcon key={index} />
            )
          ))}
        </Stack>

        <Button variant='contained' size='small' onClick={() => setPlaying(!playing)}>
          {playing ? "Stop" : "Play"}
        </Button>
      </div>
    </>
  )
}

export default App