import {useState, useEffect} from 'react';

const HOLD_TIME = 3500;

export default function StarRating({stars = 5, rating = 0, onRate}) {
  const [hover, setHover] = useState(null);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    if (userRating === null) {
      return;
    }
    const timerId = setTimeout(() => setUserRating(null), HOLD_TIME);
    return () => clearTimeout(timerId);
  }, [userRating]);

  const handleClick = (value) => {
    if (userRating !== null) {
      return;
    }
    setUserRating(value);
    if (onRate) {
      onRate(value);
    }
  };

  const shown = userRating ?? hover ?? rating;

  const renderStars = () => {
    const items = [];
    for (let i = 1; i <= stars; i++) {
      const part = Math.min(Math.max(shown - (i - 1), 0), 1);
      items.push(
        <span
          key={i}
          className="star"
          data-testid="rating-star"
          style={{'--fill': `${part * 100}%`}}
          onMouseEnter={() => setHover(i)}
          onClick={() => handleClick(i)}
        >
          ★
        </span>,
      );
    }
    return items;
  };

  return (
    <div className="star-rating" onMouseLeave={() => setHover(null)}>
      {renderStars()}
      <span className="rating-value" data-testid="rating-value">
        {userRating !== null
          ? `${userRating} (ваша оценка)`
          : rating.toFixed(1)}
      </span>
    </div>
  );
}
