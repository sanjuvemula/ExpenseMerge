import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { serverEndpoint } from "../config/appConfig";

function ExpenseSplitSection({ groupId, onSplitChange }) {
    const [members, setMembers] = useState([]);
    const [selectedMembers, setSelectedMembers] = useState({});

    // Parents typically pass an inline arrow here, so its identity changes on
    // every render. Holding it in a ref lets the effect below depend only on
    // groupId without going stale or re-fetching on each render.
    const onSplitChangeRef = useRef(onSplitChange);
    useEffect(() => {
        onSplitChangeRef.current = onSplitChange;
    });

    const handleToggle = (email, checked) => {
        const updated = {
            ...selectedMembers,
            [email]: {
                ...selectedMembers[email],
                included: checked
            }
        };
        setSelectedMembers(updated);

        const splitArray = [];
        for (const key in updated) {
            if (updated[key].included) {
                splitArray.push({
                    email: key,
                    amount: updated[key].amount
                });
            }
        }
        onSplitChange(splitArray);
    };

    const handleAmountChange = (email, value) => {
        const updated = {
            ...selectedMembers,
            [email]: {
                ...selectedMembers[email],
                amount: Number(value)
            }
        };
        setSelectedMembers(updated);

        const splitArray = [];
        for (const key in updated) {
            if (updated[key].included) {
                splitArray.push({
                    email: key,
                    amount: updated[key].amount
                });
            }
        }

        onSplitChange(splitArray);
    };

    useEffect(() => {
        if (!groupId) return;

        // Guards against a slow response for a previous groupId landing after
        // a newer one and overwriting the correct member list.
        let cancelled = false;

        const fetchGroupMembers = async () => {
            try {
                const response = await axios.get(
                    `${serverEndpoint}/groups/${groupId}`,
                    { withCredentials: true }
                );

                if (cancelled) return;

                const groupMembers = response.data.membersEmail;

                const initialData = {};
                const splitArray = [];
                groupMembers.forEach((email) => {
                    initialData[email] = {
                        included: true,
                        amount: 0
                    };
                    splitArray.push({
                        email: email,
                        amount: 0
                    });
                });

                setMembers(groupMembers);
                setSelectedMembers(initialData);
                onSplitChangeRef.current(splitArray);
            } catch (error) {
                console.log(error);
            }
        };

        fetchGroupMembers();

        return () => {
            cancelled = true;
        };
    }, [groupId]);

    return (
        <div className="mt-4">
            <hr />
            <h6 className="fw-bold text-start">Split Among Members</h6>

            {members.map((email) => (
                <div key={email} className="d-flex align-items-center mb-2">

                    <input
                        type="checkbox"
                        className="form-check-input me-2"
                        checked={selectedMembers[email]?.included || false}
                        onChange={(e) =>
                            handleToggle(email, e.target.checked)
                        }
                    />

                    <span className="me-3 flex-grow-1">
                        {email}
                    </span>

                    <input
                        type="number"
                        className="form-control form-control-sm"
                        style={{ width: "100px" }}
                        value={selectedMembers[email]?.amount || 0}
                        disabled={!selectedMembers[email]?.included}
                        onChange={(e) =>
                            handleAmountChange(email, e.target.value)
                        }
                    />
                </div>
            ))}
        </div>
    );
}

export default ExpenseSplitSection;
