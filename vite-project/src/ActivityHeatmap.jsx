import { GitHubCalendar } from "react-github-calendar";

function Activitymap({ username }) {
  if (!username) {
    return(
    <p className="hello" >Search for a GitHub profile to see contributions.</p>
    );
  }

  return (
    <div className="activitymap">
      <GitHubCalendar
        username={username}
        colorScheme="dark"
        blockSize={18}
        blockMargin={4}
        fontSize={20}
        showWeekdayLabels={false}
        showTotalCount={true}
        showMonthLabels={true}
        theme={{
          dark: [
            "#161b22",
            "#0e4429",
            "#006d32",
            "#26a641",
            "#39d353"
          ]
        }}
      />
    </div>
  );
}

export default Activitymap;