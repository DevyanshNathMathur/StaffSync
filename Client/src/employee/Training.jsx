import {
    useRecords,
    SectionHeader,
    Message,
    Status,
    formatDate
} from "../components/Common";

export default function Training() {
    const { records, loading, error } =
        useRecords("/training");

    return (
        <>
            <SectionHeader
                title="My training"
                subtitle="View the learning programs assigned to you."
            />

            <Message error={error} />

            {loading && <p>Loading programs...</p>}

            {!loading && !records.length && (
                <div className="content-panel empty-state">
                    No training programs assigned.
                </div>
            )}

            <div className="announcement-list">
                {records.map(record => (
                    <article
                        className="content-panel"
                        key={record._id}
                    >
                        <Status value={record.status} />
                        <h3>{record.title}</h3>
                        <p>{record.description}</p>

                        <p>
                            <strong>Trainer:</strong>{" "}
                            {record.trainer || "Not specified"}
                        </p>

                        <small>
                            {formatDate(record.startDate)}
                            {" – "}
                            {formatDate(record.endDate)}
                        </small>
                    </article>
                ))}
            </div>
        </>
    );
}