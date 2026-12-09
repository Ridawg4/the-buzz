import {useState} from "react";

function PermissionEditBox({ keyName, value, allKeys, allVals}) {
    const [isLoading, setIsLoading] = useState(true);
    const [options, setOptions] = useState([]);

    console.log(value)
    const optionsList = () => {
        const indexOfKey = allKeys.indexOf(keyName);

        // if (indexOfKey === -1) return [];

        if(isLoading) {
            setIsLoading(false)

            setOptions(allVals[indexOfKey].map((value) => (
                <option
                    key={keyName + "-" + value}
                    value={value}
                >
                    {value}
                </option>
            )));
        } else {
            return (options)
        }
    };

    return (
        <div>
            <label htmlFor={keyName}>{keyName}</label>

            <select
                id={keyName}
                className="permissionSelectBox"
                defaultValue={value}
            >
                {optionsList()}
            </select>
        </div>
    );
};

export default PermissionEditBox;