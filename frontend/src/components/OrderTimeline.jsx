// Order tracking timeline component
const OrderTimeline = ({ trackingHistory, currentStatus }) => {
  const steps = [
    { key: 'placed', label: 'Order Placed', icon: '📋' },
    { key: 'packed', label: 'Packed', icon: '📦' },
    { key: 'shipped', label: 'Shipped', icon: '🚚' },
    { key: 'delivered', label: 'Delivered', icon: '✅' }
  ];

  const statusOrder = ['placed', 'packed', 'shipped', 'delivered'];
  const currentIndex = statusOrder.indexOf(currentStatus);

  const getStepTime = (key) => {
    const entry = trackingHistory?.find(h => h.status === key);
    return entry ? new Date(entry.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : null;
  };

  return (
    <div className="py-4">
      <div className="flex items-center justify-between relative">
        {/* Progress bar background */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-border rounded-full" />
        <div className="absolute top-5 left-0 h-1 bg-gold rounded-full transition-all duration-500" style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }} />

        {steps.map((step, i) => {
          const isCompleted = i <= currentIndex;
          const isCurrent = i === currentIndex;
          const time = getStepTime(step.key);

          return (
            <div key={step.key} className="relative flex flex-col items-center z-10" style={{ width: '25%' }}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                isCompleted ? 'bg-gold border-gold' : 'bg-bg-card border-border'
              } ${isCurrent ? 'ring-4 ring-gold/30 scale-110' : ''}`}>
                {step.icon}
              </div>
              <p className={`text-xs mt-2 font-medium ${isCompleted ? 'text-gold' : 'text-text-muted'}`}>{step.label}</p>
              {time && <p className="text-[10px] text-text-muted mt-1">{time}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
