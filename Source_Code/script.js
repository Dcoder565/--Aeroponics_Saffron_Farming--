let tempChart, humidityChart, analyticsTempChart, analyticsHumidityChart, pumpActivityChart;
let ruleIdCounter = 4;

document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  setupNavigation();
  setupToggleSwitches();
  setupForms();
  initializeCharts();
  simulateLiveData();
  checkLoginState();
}

function checkLoginState() {
  const isLoggedIn = localStorage.getItem('isLoggedIn');

  if (!isLoggedIn) {
    showLoginPage();
  }
}

function showLoginPage() {
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));

  const loginPage = document.getElementById('login-page');
  loginPage.classList.add('active');

  document.getElementById('pageTitle').textContent = 'Login';

  document.querySelector('.sidebar').style.display = 'none';
}

function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const pages = document.querySelectorAll('.page');
  const pageTitle = document.getElementById('pageTitle');
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');

  navItems.forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();

      const pageName = this.getAttribute('data-page');

      if (pageName === 'login') {
        localStorage.removeItem('isLoggedIn');
        showLoginPage();
        return;
      }

      navItems.forEach(nav => nav.classList.remove('active'));
      this.classList.add('active');

      pages.forEach(page => page.classList.remove('active'));
      const targetPage = document.getElementById(`${pageName}-page`);
      if (targetPage) {
        targetPage.classList.add('active');

        const titles = {
          'dashboard': 'Dashboard',
          'device-control': 'Device Control',
          'automation': 'Automation Rules',
          'analytics': 'Data Analytics',
          'alerts': 'System Alerts'
        };

        pageTitle.textContent = titles[pageName] || 'Dashboard';

        if (pageName === 'analytics') {
          setTimeout(() => {
            updateAnalyticsCharts();
          }, 100);
        }
      }

      if (window.innerWidth <= 1024) {
        sidebar.classList.remove('active');
      }
    });
  });

  menuToggle.addEventListener('click', function() {
    sidebar.classList.toggle('active');
  });

  document.addEventListener('click', function(e) {
    if (window.innerWidth <= 1024) {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('active');
      }
    }
  });
}

function setupToggleSwitches() {
  const pumpToggle = document.getElementById('pumpToggle');
  const ledToggle = document.getElementById('ledToggle');
  const fanToggle = document.getElementById('fanToggle');
  const coolingToggle = document.getElementById('coolingToggle');

  pumpToggle.addEventListener('change', function() {
    updateDeviceStatus('pumpStatus', this.checked);
  });

  ledToggle.addEventListener('change', function() {
    updateDeviceStatus('ledStatus', this.checked);
  });

  fanToggle.addEventListener('change', function() {
    console.log('Fan:', this.checked ? 'ON' : 'OFF');
  });

  coolingToggle.addEventListener('change', function() {
    console.log('Cooling:', this.checked ? 'ON' : 'OFF');
  });
}

function updateDeviceStatus(elementId, isOn) {
  const statusElement = document.getElementById(elementId);
  if (statusElement) {
    statusElement.textContent = isOn ? 'ON' : 'OFF';
    statusElement.className = isOn ? 'badge badge-success' : 'badge badge-danger';
  }
}

function setupForms() {
  const deviceForm = document.getElementById('deviceForm');
  deviceForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const tempSetpoint = document.getElementById('tempSetpoint').value;
    const humiditySetpoint = document.getElementById('humiditySetpoint').value;
    const ledStart = document.getElementById('ledStart').value;
    const ledEnd = document.getElementById('ledEnd').value;
    const mistDuration = document.getElementById('mistDuration').value;
    const mistInterval = document.getElementById('mistInterval').value;

    const settings = {
      temperature: tempSetpoint,
      humidity: humiditySetpoint,
      ledSchedule: { start: ledStart, end: ledEnd },
      mistCycle: { duration: mistDuration, interval: mistInterval }
    };

    localStorage.setItem('deviceSettings', JSON.stringify(settings));

    alert('Settings saved successfully!\n\n' +
          `Temperature Setpoint: ${tempSetpoint}°C\n` +
          `Humidity Setpoint: ${humiditySetpoint}%\n` +
          `LED Schedule: ${ledStart} - ${ledEnd}\n` +
          `Mist Cycle: ${mistDuration}s every ${mistInterval}min`);
  });

  const ruleForm = document.getElementById('ruleForm');
  ruleForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const condition = document.getElementById('ruleCondition').value;
    const action = document.getElementById('ruleAction').value;

    addRuleToTable(condition, action);

    this.reset();
  });

  const loginForm = document.getElementById('loginForm');
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email && password) {
      localStorage.setItem('isLoggedIn', 'true');

      document.querySelector('.sidebar').style.display = 'block';

      const pages = document.querySelectorAll('.page');
      pages.forEach(page => page.classList.remove('active'));

      document.getElementById('dashboard-page').classList.add('active');
      document.getElementById('pageTitle').textContent = 'Dashboard';

      const navItems = document.querySelectorAll('.nav-item');
      navItems.forEach(nav => nav.classList.remove('active'));
      document.querySelector('[data-page="dashboard"]').classList.add('active');

      alert('Login successful! Welcome to Saffron Aeroponics Control System.');
    }
  });
}

function addRuleToTable(condition, action) {
  const tableBody = document.querySelector('#rulesTable tbody');
  const newRow = document.createElement('tr');

  newRow.innerHTML = `
    <td>${ruleIdCounter}</td>
    <td>${condition}</td>
    <td>${action}</td>
    <td><span class="badge badge-success">ACTIVE</span></td>
    <td>
      <button class="btn-icon btn-danger" onclick="deleteRule(this)">
        <i class="fas fa-trash"></i>
      </button>
    </td>
  `;

  tableBody.appendChild(newRow);
  ruleIdCounter++;

  newRow.style.animation = 'fadeIn 0.3s ease';
}

function deleteRule(button) {
  if (confirm('Are you sure you want to delete this rule?')) {
    const row = button.closest('tr');
    row.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
      row.remove();
    }, 300);
  }
}

function downloadCSV() {
  const dateFrom = document.getElementById('dateFrom').value;
  const dateTo = document.getElementById('dateTo').value;

  alert(`CSV Export Simulation\n\nExporting data from ${dateFrom} to ${dateTo}\n\nIn a real implementation, this would generate and download a CSV file with:\n- Temperature readings\n- Humidity readings\n- Pump activity logs\n- System events`);

  console.log('CSV download simulated for date range:', dateFrom, 'to', dateTo);
}

function initializeCharts() {
  const tempCtx = document.getElementById('tempChart');
  const humidityCtx = document.getElementById('humidityChart');

  if (tempCtx && humidityCtx) {
    const timeLabels = generateTimeLabels(24);
    const tempData = generateRandomData(24, 20, 25);
    const humidityData = generateRandomData(24, 60, 70);

    tempChart = new Chart(tempCtx, {
      type: 'line',
      data: {
        labels: timeLabels,
        datasets: [{
          label: 'Temperature (°C)',
          data: tempData,
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          borderWidth: 2,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 15,
            max: 30
          }
        }
      }
    });

    humidityChart = new Chart(humidityCtx, {
      type: 'line',
      data: {
        labels: timeLabels,
        datasets: [{
          label: 'Humidity (%)',
          data: humidityData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 40,
            max: 80
          }
        }
      }
    });
  }
}

function updateAnalyticsCharts() {
  const analyticsTempCtx = document.getElementById('analyticsTempChart');
  const analyticsHumidityCtx = document.getElementById('analyticsHumidityChart');
  const pumpActivityCtx = document.getElementById('pumpActivityChart');

  if (analyticsTempChart) {
    analyticsTempChart.destroy();
  }
  if (analyticsHumidityChart) {
    analyticsHumidityChart.destroy();
  }
  if (pumpActivityChart) {
    pumpActivityChart.destroy();
  }

  const dateLabels = generateDateLabels(7);
  const tempData = generateRandomData(7, 20, 25);
  const humidityData = generateRandomData(7, 60, 70);
  const pumpData = generateRandomData(7, 10, 30);

  analyticsTempChart = new Chart(analyticsTempCtx, {
    type: 'line',
    data: {
      labels: dateLabels,
      datasets: [{
        label: 'Average Temperature (°C)',
        data: tempData,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 15,
          max: 30
        }
      }
    }
  });

  analyticsHumidityChart = new Chart(analyticsHumidityCtx, {
    type: 'line',
    data: {
      labels: dateLabels,
      datasets: [{
        label: 'Average Humidity (%)',
        data: humidityData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          min: 40,
          max: 80
        }
      }
    }
  });

  pumpActivityChart = new Chart(pumpActivityCtx, {
    type: 'bar',
    data: {
      labels: dateLabels,
      datasets: [{
        label: 'Pump Cycles',
        data: pumpData,
        backgroundColor: 'rgba(139, 92, 246, 0.7)',
        borderColor: '#8b5cf6',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}

function generateTimeLabels(hours) {
  const labels = [];
  const now = new Date();

  for (let i = hours - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    labels.push(time.getHours() + ':00');
  }

  return labels;
}

function generateDateLabels(days) {
  const labels = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
  }

  return labels;
}

function generateRandomData(count, min, max) {
  const data = [];
  for (let i = 0; i < count; i++) {
    data.push((Math.random() * (max - min) + min).toFixed(1));
  }
  return data;
}

function simulateLiveData() {
  setInterval(() => {
    const tempValue = document.getElementById('tempValue');
    const humidityValue = document.getElementById('humidityValue');
    const waterValue = document.getElementById('waterValue');

    if (tempValue) {
      const newTemp = (20 + Math.random() * 5).toFixed(1);
      tempValue.textContent = newTemp + '°C';
    }

    if (humidityValue) {
      const newHumidity = Math.floor(60 + Math.random() * 10);
      humidityValue.textContent = newHumidity + '%';
    }

    if (waterValue) {
      const currentWater = parseInt(waterValue.textContent);
      const newWater = Math.max(15, currentWater - Math.floor(Math.random() * 2));
      waterValue.textContent = newWater + '%';
    }

    if (tempChart && tempChart.data.datasets[0].data.length > 0) {
      tempChart.data.datasets[0].data.shift();
      tempChart.data.datasets[0].data.push((20 + Math.random() * 5).toFixed(1));
      tempChart.data.labels.shift();
      tempChart.data.labels.push(new Date().getHours() + ':' + new Date().getMinutes());
      tempChart.update('none');
    }

    if (humidityChart && humidityChart.data.datasets[0].data.length > 0) {
      humidityChart.data.datasets[0].data.shift();
      humidityChart.data.datasets[0].data.push(Math.floor(60 + Math.random() * 10));
      humidityChart.data.labels.shift();
      humidityChart.data.labels.push(new Date().getHours() + ':' + new Date().getMinutes());
      humidityChart.update('none');
    }
  }, 5000);
}
