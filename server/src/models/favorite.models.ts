import mongoose,{ Document,Schema } from "mongoose";

export interface IFavorite extends Document{
    userId : string;
    stationId : mongoose.Types.ObjectId;
    createdAt : Date;
    updatedAt : Date
}

const favoriteSchema=new Schema<IFavorite>({
    userId : {
        type : String,
        required : true,
        index : true
    },
    stationId : {
        type : Schema.Types.ObjectId,
        ref : 'Station',
        required : true
    }
},{timestamps : true})

favoriteSchema.index({ userId: 1, stationId: 1 }, { unique: true });
export const Favorite=mongoose.model('Favorite',favoriteSchema)