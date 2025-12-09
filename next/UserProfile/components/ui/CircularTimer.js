// components/ui/CircularTimer.js
/*
The commponent receives two props: seconds(how many secondas are left) and total (the original full time (60 seconds)
The circle's radius is 45px and the formula for the full lenght of a circle is : circumference = 2 x PI x radius
So we calculated how long the perimeter of the circle is and this is used to determine how much of the red circle's stroke should be visible.
The whole circle is a scalable vector graphic  - so we drew 2 circles inside (te gray and red one)
*/
export default function CircularTimer({ seconds, total }) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;

  const progress = seconds / total; //gives a percentage of how much time is left
  const strokeDashoffset = circumference * (1 - progress);  
  return (
    <svg width="120" height="120">
      {/* Background circle */}
      <circle
        cx="60"
        cy="60"
        r={radius}
        stroke="#ddd"
        strokeWidth="10"
        fill="none"
      />

      {/* Animated progress circle */}
      <circle
        cx="60"
        cy="60"
        r={radius}
        stroke="red"
        strokeWidth="10"
        fill="none"
        strokeDasharray={circumference}   //sets the total visible length of the circle's stroke.
        strokeDashoffset={strokeDashoffset} //this cuts away part of the circle based on time left - as strokeDashoffset increases, the circle diappears

        strokeLinecap="round"  // makes the edge round
        style={{ transition: 'stroke-dashoffset 1s linear' }}  //This animates the shrinking ring smoothly every second.
      />

      {/* Text in center */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.35em"
        fontSize="22"
        fontWeight="bold"
        fill="black"
      >
        {seconds}
      </text>
    </svg>
  );
}
