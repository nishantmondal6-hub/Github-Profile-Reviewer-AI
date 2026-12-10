import React from 'react';
import { Pie,PieChart,Cell,Tooltip,ResponsiveContainer} from 'recharts';



const LangCharts = () => {

    const data = [
    { name: "Python", value: 40 },
    { name: "JavaScript", value: 30 },
    { name: "Css", value: 10},
    { name: "others", value: 20 },

];

const colors = [ "blue", "green", "yellow", "red" ];



  
  return (
     <div className="LangCharts" style={{width:"70%", height:200}}>

      <ResponsiveContainer>
        <PieChart>
          <Pie
          data={data}
          
          cx="50%"
          cy="50%"
          dataKey="value"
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
    </div>
    
  )
}

export default LangCharts
