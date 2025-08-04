
// payload

export type comment = {
    text: string;
    rating: string;
}

export type payload = {
    poiUUID: string;
    accessToken: string;
    comment: comment;
}


// response
export type response = {
    success: boolean;
}