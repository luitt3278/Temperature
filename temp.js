// script.js - Temperature Converter Logic with real-time updates

// DOM Elements
const celsiusInput = document.getElementById('celsius');
const fahrenheitInput = document.getElementById('fahrenheit');
const kelvinInput = document.getElementById('kelvin');
const clearBtn = document.getElementById('clearBtn');
const swapBtn = document.getElementById('swapBtn');

// Helper function to round to 4 decimal places for clean display
function round(value, decimals = 4) {
    if (value === '' || value === null || isNaN(value)) return '';
    const rounded = Number(value).toFixed(decimals);
    // Remove trailing zeros after decimal point for cleaner look
    return parseFloat(rounded).toString();
}

// Conversion functions (precision handled)
function celsiusToFahrenheit(c) {
    if (c === '' || isNaN(c)) return '';
    return (c * 9/5) + 32;
}

function celsiusToKelvin(c) {
    if (c === '' || isNaN(c)) return '';
    return c + 273.15;
}

function fahrenheitToCelsius(f) {
    if (f === '' || isNaN(f)) return '';
    return (f - 32) * 5/9;
}

function fahrenheitToKelvin(f) {
    if (f === '' || isNaN(f)) return '';
    return (f - 32) * 5/9 + 273.15;
}

function kelvinToCelsius(k) {
    if (k === '' || isNaN(k)) return '';
    return k - 273.15;
}

function kelvinToFahrenheit(k) {
    if (k === '' || isNaN(k)) return '';
    return (k - 273.15) * 9/5 + 32;
}

// Core update functions - each updates the other two fields based on which was changed
let isUpdating = false;  // Prevent recursive updates

function updateFromCelsius() {
    if (isUpdating) return;
    isUpdating = true;
    
    let cValue = celsiusInput.value;
    if (cValue === '') {
        fahrenheitInput.value = '';
        kelvinInput.value = '';
        isUpdating = false;
        return;
    }
    
    let celsius = parseFloat(cValue);
    if (isNaN(celsius)) {
        fahrenheitInput.value = '';
        kelvinInput.value = '';
        isUpdating = false;
        return;
    }
    
    // Perform conversions
    let fahrenheit = celsiusToFahrenheit(celsius);
    let kelvin = celsiusToKelvin(celsius);
    
    fahrenheitInput.value = round(fahrenheit, 4);
    kelvinInput.value = round(kelvin, 4);
    
    isUpdating = false;
}

function updateFromFahrenheit() {
    if (isUpdating) return;
    isUpdating = true;
    
    let fValue = fahrenheitInput.value;
    if (fValue === '') {
        celsiusInput.value = '';
        kelvinInput.value = '';
        isUpdating = false;
        return;
    }
    
    let fahrenheit = parseFloat(fValue);
    if (isNaN(fahrenheit)) {
        celsiusInput.value = '';
        kelvinInput.value = '';
        isUpdating = false;
        return;
    }
    
    let celsius = fahrenheitToCelsius(fahrenheit);
    let kelvin = fahrenheitToKelvin(fahrenheit);
    
    celsiusInput.value = round(celsius, 4);
    kelvinInput.value = round(kelvin, 4);
    
    isUpdating = false;
}

function updateFromKelvin() {
    if (isUpdating) return;
    isUpdating = true;
    
    let kValue = kelvinInput.value;
    if (kValue === '') {
        celsiusInput.value = '';
        fahrenheitInput.value = '';
        isUpdating = false;
        return;
    }
    
    let kelvin = parseFloat(kValue);
    if (isNaN(kelvin)) {
        celsiusInput.value = '';
        fahrenheitInput.value = '';
        isUpdating = false;
        return;
    }
    
    // Absolute zero guard (optional warning, but still allows theoretical)
    let celsius = kelvinToCelsius(kelvin);
    let fahrenheit = kelvinToFahrenheit(kelvin);
    
    celsiusInput.value = round(celsius, 4);
    fahrenheitInput.value = round(fahrenheit, 4);
    
    isUpdating = false;
}

// Clear all input fields
function clearAllFields() {
    isUpdating = true;
    celsiusInput.value = '';
    fahrenheitInput.value = '';
    kelvinInput.value = '';
    isUpdating = false;
    
    // Optional: gentle focus feedback
    celsiusInput.focus();
}

// Swap between Celsius and Fahrenheit (clever: use current celsius or fahrenheit to swap)
function swapCelsiusFahrenheit() {
    // If both fields have values, we'll swap them: set Celsius to Fahrenheit converted, etc.
    // But better: if celsius has a value, use it to set Fahrenheit and vice versa?
    // For a nice UX: swap the numerical values between the two fields, but recompute properly.
    // Approach: take existing celsius value (if valid) and set fahrenheit to that cel->fah, 
    // then set celsius to old fah->cel. But if both empty, do nothing.
    
    const cVal = celsiusInput.value;
    const fVal = fahrenheitInput.value;
    
    if (cVal !== '' && !isNaN(parseFloat(cVal))) {
        // use current Celsius to generate new Fahrenheit, but we want to swap roles
        let currentC = parseFloat(cVal);
        let swappedCelsius = fahrenheitToCelsius(currentC); // if we swap, new celsius comes from old fahrenheit? hmm
        // Cleaner: Set Fahrenheit to old Celsius value? No, accurate swap means using conversions
        // Better: take both values if available or just one and swap meaning.
        if (fVal !== '' && !isNaN(parseFloat(fVal))) {
            // both fields have data: swap actual temperatures (cross-convert)
            let oldC = parseFloat(cVal);
            let oldF = parseFloat(fVal);
            celsiusInput.value = round(fahrenheitToCelsius(oldF), 4);
            fahrenheitInput.value = round(celsiusToFahrenheit(oldC), 4);
            // trigger the corresponding update chain without recursion
            updateFromCelsius();
        } else {
            // only Celsius is filled: convert celsius to fahrenheit and set old fahrenheit to celsius
            let oldC = parseFloat(cVal);
            let newF = celsiusToFahrenheit(oldC);
            let newC = fahrenheitToCelsius(newF);  // this is just identity but we want the swap
            // Actually simpler: set fahrenheit from oldC, then set celsius from oldC?? No.
            // Desired Swap: originally we had "C = X". After swap, we want F = X, and C = X_fah_equiv.
            celsiusInput.value = round(fahrenheitToCelsius(oldC), 4);
            fahrenheitInput.value = round(celsiusToFahrenheit(oldC), 4);
            updateFromCelsius();
        }
    } 
    else if (fVal !== '' && !isNaN(parseFloat(fVal))) {
        let oldF = parseFloat(fVal);
        celsiusInput.value = round(fahrenheitToCelsius(oldF), 4);
        fahrenheitInput.value = round(celsiusToFahrenheit(parseFloat(celsiusInput.value)), 4);
        updateFromFahrenheit();
    }
    else {
        // no valid data, do nothing but maybe gentle notify in console
        return;
    }
    // ensure the whole chain updates cleanly
    setTimeout(() => {
        // final sync: trigger update from the changed celsius or fahrenheit
        if (celsiusInput.value !== '') updateFromCelsius();
        else if (fahrenheitInput.value !== '') updateFromFahrenheit();
        else if (kelvinInput.value !== '') updateFromKelvin();
    }, 0);
}

// Alternative better swap: gracefully exchange Celsius and Fahrenheit current values 
// but using conversion formulas -> a more reliable swap function
function improvedSwap() {
    isUpdating = true;
    let c = celsiusInput.value;
    let f = fahrenheitInput.value;
    
    let validC = (c !== '' && !isNaN(parseFloat(c)));
    let validF = (f !== '' && !isNaN(parseFloat(f)));
    
    if (validC && validF) {
        let newC = fahrenheitToCelsius(parseFloat(f));
        let newF = celsiusToFahrenheit(parseFloat(c));
        celsiusInput.value = round(newC, 4);
        fahrenheitInput.value = round(newF, 4);
    } 
    else if (validC) {
        let tempC = parseFloat(c);
        celsiusInput.value = round(fahrenheitToCelsius(celsiusToFahrenheit(tempC)), 4);
        fahrenheitInput.value = round(celsiusToFahrenheit(tempC), 4);
    }
    else if (validF) {
        let tempF = parseFloat(f);
        fahrenheitInput.value = round(celsiusToFahrenheit(fahrenheitToCelsius(tempF)), 4);
        celsiusInput.value = round(fahrenheitToCelsius(tempF), 4);
    }
    
    isUpdating = false;
    // Trigger updates
    if (celsiusInput.value !== '') updateFromCelsius();
    else if (fahrenheitInput.value !== '') updateFromFahrenheit();
    else if (kelvinInput.value !== '') updateFromKelvin();
}

// Event Listeners
celsiusInput.addEventListener('input', function(e) {
    updateFromCelsius();
});

fahrenheitInput.addEventListener('input', function(e) {
    updateFromFahrenheit();
});

kelvinInput.addEventListener('input', function(e) {
    updateFromKelvin();
});

clearBtn.addEventListener('click', function() {
    clearAllFields();
});

swapBtn.addEventListener('click', function() {
    improvedSwap();
});

// Optional: initial demo example on page load (set 25°C as example)
window.addEventListener('DOMContentLoaded', () => {
    celsiusInput.value = '25';
    updateFromCelsius();
});

// Handle edge case: Entering invalid characters quickly, reset blank is fine
// Also keep a nice user experience for absolute zero warning (no blocking though)