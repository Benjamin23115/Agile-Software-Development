
// payload

export type payload = {
    poiUUID: string;
}

type comment = {
    comment: string;
    username: string;
    timestamp: string;
}

// response
export type response = {
    comments: comment[];
}