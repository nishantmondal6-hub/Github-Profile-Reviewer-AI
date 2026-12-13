import React from 'react';
import { Pie,PieChart,Cell,Tooltip,ResponsiveContainer} from 'recharts';



const LangCharts = ({ languages = {} }) => {

const dummyData = [
    { name: "Python", value: 40 },
    { name: "JavaScript", value: 30 },
    { name: "CSS", value: 15 },
    { name: "TypeScript", value: 15 }
];

const realData = Object.entries(languages)
    .map(([name, value]) => ({
        name,
        value: Number(value)
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
const data = realData.length > 0 ? realData : dummyData;
const colors = [ "blue", "green", "yellow", "red" ];



  
  return (
     <div
  className="LangCharts"
  style={{
    width: "100%",
    height: 200,
    display: "flex",
    alignItems: "center",
    gap: "10px"
  }}
>

  <div style={{ width: "65%", height: 200 }}>


  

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

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
  {data.map((item, i) => (
    <div
      key={item.name}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "7px",
        fontSize: "12px",
        color: "white"
      }}
    >  
      <div
        style={{
          width: "10px",
          height: "10px",
          backgroundColor: colors[i % colors.length],
          borderRadius: "3px"
        }}
      />

      <span>{item.name}</span>
    </div>
  ))}
</div>
    </div>
    
  )
}

export default LangCharts
