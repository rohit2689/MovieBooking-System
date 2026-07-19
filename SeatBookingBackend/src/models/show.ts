import mongoose, {Document, Schema} from "mongoose";

interface Ishow extends Document {
    movieName : string;
    time : string;
    totalSeats: number;
}

const showSchema = new Schema<Ishow> ({
    movieName : {type: String, required: true},
    time: {type: String, required: true},
    totalSeats: {type: Number, required:true}
});

const Show = mongoose.model<Ishow>('Shows', showSchema);

export default Show;
export type {Ishow};