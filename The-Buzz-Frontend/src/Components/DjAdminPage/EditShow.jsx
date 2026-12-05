import {daysOfWeek} from "../DaysOfWeek.js";

function CreateShow({show, hasAtLeastOneShow = false}) {

    const createShowEntry = (event) => {
        event.preventDefault()

    }

        return(<div className="show-creation-widget">
            <form onSubmit={createShowEntry}>
                <div className="show-form-input">
                    <label htmlFor="showName">Show Name</label>
                    <input id="showName" type="text" placeholder="Show name" value={show.title}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showDesc">Show Description</label>
                    <textarea id="showDesc" placeholder="Show description" value={show.description}></textarea>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showWeekDate">Show Weekday</label>
                    <select id="showWeekDate" name="showWeekDate" defaultValue={show.showWeekDay}>
                        {daysOfWeek.map((day, index) => (
                            <option key={day} value={index}>{day}</option>
                        ))}
                    </select>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showStartTime">Show Start Time</label>
                    <input id="showStartTime" step={300} type="time" defaultValue={show.startTime}></input>
                </div>
                <div className="show-form-input">
                    <label htmlFor="showEndTime">Show End Time</label>
                    <input id="showEndTime" step={300} type="time" defaultValue={show.endTime}></input>
                </div>
        </form>
        </div>)
}

export default CreateShow;