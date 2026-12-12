const levelDemo = document.querySelector('#two-level-demo');
const temperature = levelDemo.querySelector('input');
const temperatureReadout = levelDemo.querySelector('[data-temperature]');
const groundMeter = levelDemo.querySelector('#ground-probability');
const excitedMeter = levelDemo.querySelector('#excited-probability');
const groundReadout = levelDemo.querySelector('[data-ground]');
const excitedReadout = levelDemo.querySelector('[data-excited]');
const percent = new Intl.NumberFormat('zh-CN', { style: 'percent', maximumFractionDigits: 1 });

function updateLevelProbabilities() {
  const scaledTemperature = temperature.valueAsNumber;
  const weight = scaledTemperature === 0 ? 0 : Math.exp(-1 / scaledTemperature);
  const excitedProbability = weight / (1 + weight);
  temperatureReadout.value = scaledTemperature.toFixed(2);
  groundMeter.value = 1 - excitedProbability;
  excitedMeter.value = excitedProbability;
  groundReadout.textContent = percent.format(groundMeter.value);
  excitedReadout.textContent = percent.format(excitedMeter.value);
}

temperature.addEventListener('input', updateLevelProbabilities);
updateLevelProbabilities();
