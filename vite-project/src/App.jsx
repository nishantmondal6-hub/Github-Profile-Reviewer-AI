
import './App.css'
import calendar from './assets/calendar.svg'
import star from './assets/star.svg'
import user from './assets/users.svg'
import chart from './assets/chart.svg'
import code from './assets/code.svg'
import flame from './assets/flame.svg'
import trophy from './assets/trophy.svg'
import sparkle from './assets/sparkle.svg'
import back from './assets/barback.jpeg'
import DonutCharts from "./charts"


function App() {
 

  return (
    <>
    <div className="top">
      <span className="g">GitHub</span>
      <span className="r">Reviewer</span>
      
      </div>

    <div className="bar">
      <span className="w">Welcome back,</span>
      <span className="n">
        <h1>Nishant Mondal</h1>
      </span>
      <span className="s">Let's Explore your Profile how you're doing!</span>
      

    </div>

    <div className="stats">
       

    <div className="repos">
      
       <span className="cal">
        
        <img src={calendar}></img>
       </span>
      
  <h3 className="t">Total Repositories</h3>
  </div>

    <div className="stars">
      <span className="st">
        <img src={star}></img>
      </span>
      <h3 className="star">Total Stars</h3>
    </div>

    <div className="follow">
      <span className="fol">
        <img src={user}></img>
      </span>
      <h3 className="f">Total Followers</h3>

    </div>
    <div className="following">
      <span className="foll">
        <img src={user}></img>
      </span>
      <h3 className="fo">Total Following</h3>
    </div>

     
 

    <div className="profiles">
      <h3 className="profile">Profile Score</h3>
       <DonutCharts />
    </div>
    </div>


    <div className="statss">
      <div className="contri">
        <span className="co">
          <img src={chart}></img>
        </span>
        <h3 className="con">Contribution Activity</h3>
      </div>
      <div className="lang">
        <span className="langu">
          <img src={code}></img>
        </span>
        <h3 className="lan">Language Breakdown</h3>
      </div>
      <div className="heat">
        <span className="hm">
          <img src={flame}></img>
        </span>
        <h3 className="map">Activity HeatMap</h3>
      </div>
      
    </div>
    <div className="statsss">
      <div className="tooo">
        <span className="tr">
          <img src={trophy}></img>
        </span>
        <h3 className="repo">Top Repositories</h3>
      </div>
      <div className="AI">
        <span className="air">
          <img src={sparkle}></img>
        </span>
        
        <h3 className="review">AI Review</h3>
      </div>
    </div>
    </>
  )
}

export default App;

