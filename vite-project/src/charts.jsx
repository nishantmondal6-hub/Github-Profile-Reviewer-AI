import React from 'react';
import { Pie,PieChart,Cell,Tooltip,ResponsiveContainer} from 'recharts';

const DonutCharts = ({ score = 0 }) => {

  const maxscore = 100;
  const actualScore = Math.max(0, Math.min(100, Number(score) || 0));

  const data = [
    { name: 'score', value: score },
    { name: 'Remaining', value: Math.max(0, maxscore - score) },

  ];
  const colors = ["#0066FF", "white"]
  return (
    <>
    <div className="DonutCharts" style={{width:"50%", height:180}}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
          data={data}
          cx="50%"
          cy="50%"
          dataKey="value"
          innerRadius={"60%"}
          outerRadius="80%"
          startAngle={90}
          endAngle={-270}
          >
            <Tooltip/>
            {data.map((curitem,i)=>{
              return <Cell key={curitem.name} fill={colors[i]}/>
            })}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="sco">
      <h2>{actualScore}/100</h2>
    </div>
    </div>
    
    
    
    </>
    
  )
}

export default DonutCharts