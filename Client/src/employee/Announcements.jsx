import { Megaphone } from "lucide-react";

import {
    useRecords,
    SectionHeader,
    Message,
    Status,
    formatDate
} from "../components/Common";

export default function Announcements() {
    const { records, loading, error } =
        useRecords("/announcements");

    return (
        <>
            <SectionHeader
                title="Company announcements"
                subtitle="Stay informed about company news, events and policies."
            />

            <Message error={error} />

            {loading && <p>Loading announcements...</p>}

            {!loading && !records.length && (
                <div className="content-panel empty-state">
                    <Megaphone size={30} />
                    <p>No announcements available.</p>
                </div>
            )}

            <div className="announcement-list">
                {records.map(record => (
                    <article
                        className="content-panel"
                        key={record._id}
                    >
                        <div className="panel-top">
                            <Status value={record.category} />
                            <small>{formatDate(record.createdAt)}</small>
                        </div>

                        <h3>{record.title}</h3>

                        <p className="preserve-text">
                            {record.content}
                        </p>

                        <small className="muted">
                            Posted by {record.postedBy?.name || "HR"}
                        </small>
                    </article>
                ))}
            </div>
        </>
    );
}