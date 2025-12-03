import React, { useState, useMemo } from 'react';
import { ROUTES, DISCOUNT_RATE, formatCurrency } from '../utils/helpers';
import './FareCalculator.css';

function FareCalculator() {
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [totalPassengers, setTotalPassengers] = useState(1);
  const [discountedPassengers, setDiscountedPassengers] = useState(0);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [isCalculated, setIsCalculated] = useState(false);
  const [error, setError] = useState('');

  const selectedRoute = useMemo(
    () => ROUTES.find(r => r.id === parseInt(selectedRouteId)),
    [selectedRouteId]
  );

  const {
    regularPassengers,
    discountedFare,
    totalFare,
    change
  } = useMemo(() => {
    if (!selectedRoute) return {
      regularPassengers: 0,
      discountedFare: 0,
      totalFare: 0,
      change: 0
    };

    const routeFare = selectedRoute.fare;
    const regPass = Math.max(0, totalPassengers - discountedPassengers);
    const discFare = routeFare * (1 - DISCOUNT_RATE);
    const total = (regPass * routeFare) + (discountedPassengers * discFare);
    const cashChange = paymentAmount - total;

    return {
      regularPassengers: regPass,
      discountedFare: discFare,
      totalFare: total,
      change: cashChange
    };
  }, [selectedRoute, totalPassengers, discountedPassengers, paymentAmount]);

  const handleCalculate = (e) => {
    e.preventDefault();
    setError('');
    setIsCalculated(false);

    if (!selectedRoute) {
      setError('Please select a valid route.');
      return;
    }
    if (totalPassengers <= 0) {
      setError('Total passengers must be greater than zero.');
      return;
    }
    if (discountedPassengers < 0 || discountedPassengers > totalPassengers) {
      setError('Invalid number of discounted passengers.');
      return;
    }

    setIsCalculated(true);
  };

  const handlePayment = (e) => {
    e.preventDefault();
    if (totalFare > 0 && paymentAmount < totalFare) {
      setError(`Insufficient payment. You still owe ${formatCurrency(totalFare - paymentAmount)}`);
      return;
    }
    setError('');
  };

  const handleReset = () => {
    setSelectedRouteId('');
    setTotalPassengers(1);
    setDiscountedPassengers(0);
    setPaymentAmount(0);
    setIsCalculated(false);
    setError('');
  };

  return (
    <div className="fare-calculator">
      <h2>Welcome to MCT Bus!</h2>
      <h3>Macabebe Central Transit Hub</h3>
      <p className="discount-info">
        Discount Rate: {formatCurrency(0)} (10% off for Students/Senior/PWD)
      </p>
      
      {error && <div className="error-message">❌ {error}</div>}

      <form onSubmit={handleCalculate}>
        <h3>1. Select Route</h3>
        <select
          value={selectedRouteId}
          onChange={(e) => { setSelectedRouteId(e.target.value); setIsCalculated(false); }}
          required
        >
          <option value="" disabled>Select a Route</option>
          {ROUTES.map((route) => (
            <option key={route.id} value={route.id}>
              {route.start} ➜ {route.end} ({formatCurrency(route.fare)})
            </option>
          ))}
        </select>

        <h3>2. Passenger Details</h3>
        <label>
          Total Passengers:
          <input
            type="number"
            min="1"
            value={totalPassengers}
            onChange={(e) => { 
              setTotalPassengers(parseInt(e.target.value) || 0); 
              setIsCalculated(false);
              if (parseInt(e.target.value) < discountedPassengers) {
                setDiscountedPassengers(parseInt(e.target.value) || 0);
              }
            }}
            required
          />
        </label>
        <label>
          Discounted Passengers (Student/Senior/PWD):
          <input
            type="number"
            min="0"
            max={totalPassengers}
            value={discountedPassengers}
            onChange={(e) => { 
              setDiscountedPassengers(parseInt(e.target.value) || 0); 
              setIsCalculated(false); 
            }}
            required
          />
        </label>
        
        <button type="submit" disabled={!selectedRoute}>Calculate Fare</button>
      </form>

      {isCalculated && selectedRoute && (
        <div className="fare-breakdown">
          <h3>FARE BREAKDOWN</h3>
          <p><strong>Route:</strong> {selectedRoute.start} ➜ {selectedRoute.end}</p>
          <p><strong>Regular Fare:</strong> {formatCurrency(selectedRoute.fare)}</p>
          <p><strong>Discounted Fare:</strong> {formatCurrency(discountedFare)}</p>
          <p><strong>Regular Passengers:</strong> {regularPassengers}</p>
          <p><strong>Discounted Passengers:</strong> {discountedPassengers}</p>
          <div className="total-fare">
            <strong>Total Fare:</strong> <span>{formatCurrency(totalFare)}</span>
          </div>

          <form onSubmit={handlePayment} className="payment-form">
            <h3>3. Payment</h3>
            <label>
              Enter Payment Amount:
              <input
                type="number"
                min={totalFare}
                step="0.01"
                value={paymentAmount || ''}
                onChange={(e) => { setPaymentAmount(parseFloat(e.target.value) || 0); setError(''); }}
                required
              />
            </label>
            <button type="submit" disabled={paymentAmount < totalFare}>Process Payment</button>
          </form>

          {(paymentAmount >= totalFare && totalFare > 0) && (
            <div className="ticket-summary">
              <h3>TICKET SUMMARY</h3>
              <p><strong>Total Fare:</strong> {formatCurrency(totalFare)}</p>
              <p><strong>Payment:</strong> {formatCurrency(paymentAmount)}</p>
              <div className="change">
                <strong>Change:</strong> <span>{formatCurrency(change)}</span>
              </div>
              <p className="thanks">
                Thank you for riding MCT Bus!
              </p>
            </div>
          )}
          <button onClick={handleReset} className="reset-button">
            Start New Transaction
          </button>
        </div>
      )}
    </div>
  );
}

export default FareCalculator;