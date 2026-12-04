function CreateShow({createShow}) {

    const createShowEntry = (event) => {
        event.preventDefault()
        let showName = document.getElementById("showName").value;
        let showDesc = document.getElementById("showDesc").value;
        let showWeekDate = document.getElementById("showWeekDate").value;
        let showStartTime = document.getElementById("showStartTime").value + ":00";
        let showEndTime = document.getElementById("showEndTime").value + ":00";

        let showObject = {name: showName, desc: showDesc, weekDate: showWeekDate,
            startTime: showStartTime, endTime: showEndTime};

        createShow(showObject)
    }

        return(<div className="show-creation-widget">
            <form onSubmit={createShowEntry}>
                <div className="show-form-input">
                    <label htmlFor="showName">Show Name</label>
                    <input id="showName" type="text" placeholder="Show name"></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showDesc">Show Description</label>
                    <textarea id="showDesc" placeholder="Show description"></textarea>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showWeekDate">Show Weekday</label>
                    <input id="showWeekDate" type="date"></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showStartTime">Show Start Time</label>
                    <input id="showStartTime" step={300} type="time"></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showEndTime">Show End Time</label>
                    <input id="showEndTime" step={300} type="time"></input>
                </div>

                <div className="show-form-buttons">
                    <button type="cancel">Cancel</button>
                    <button type="submit">Create Show</button>
                </div>
        </form>
        </div>)
}

export default CreateShow;