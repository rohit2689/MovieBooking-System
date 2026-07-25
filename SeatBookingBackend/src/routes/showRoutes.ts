import express from 'express';
import Show from'../models/show.js';
import Seat from '../models/Seat.js';

const router = express.Router();

router.post('/shows', async (req, res) => {
      try {
           const show = new Show(req.body);
           const savedShow = await show.save();
           for(let i=1; i<=savedShow.totalSeats; i++) {
                const seat = new Seat({
                      showId : savedShow._id,
                      seatNumber: i,
                      status : 'available',
                      lockedBy : null
                });
                await seat.save();
           }
           res.status(201).json(savedShow);
      }catch(err: any) {
         res.status(500).json({message: err.message});
      }
});

router.get('/shows/:id/seats', async (req, res) => {
       try {
           const seat = await Seat.find({showId : req.params.id});
           res.status(201).json(seat);
       }catch(err: any) {
         res.status(500).json({message : err.message});
       }
});

router.get('/shows', async (req, res) => {
    try {
        const shows = await Show.find();
        res.status(200).json(shows);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
