import mongoose, { Document, Schema } from "mongoose";

interface Iseats extends Document {
    showId : string;
    seatNumber : number;
    status : 'locked' | 'available' | 'booked';
    lockedBy: string | null;
}


const seatsSchema = new Schema<Iseats>({
    showId : {type : String, required:true},
    seatNumber: {type: Number, required: true},
    status: {type: String, default: 'available'},
    lockedBy: {type: String, default: null}
})


const Seats = mongoose.model<Iseats>('Seats', seatsSchema);

export default Seats;
export type {Iseats};