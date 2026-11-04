const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const fetchuser = require('../middleWear/fetchuser');
const { body, validationResult } = require('express-validator');

//ROUTE 1: GET all the notes using: GET "/api/auth/getuser".login required
router.get('/fetchallnotes', fetchuser, async (req, response) => {
    try {
        const notes = await Note.find({ user: req.user.id });
        response.json(notes)
    } catch (error) {
        console.error(error.message);
        response.status(500).send("Internal Server Error");
    }
})

//ROUTE 2: Add a Note using: POST "/api/auth/addnotes".login required
router.post('/addnotes', fetchuser, [
    body('title', 'Title must be at least 3 characters').isLength({ min: 3 }),
    body('description', 'Description must be at least 5 characters').isLength({ min: 5 }),
], async (req, response) => {
    try {
        const { title, description, tag } = req.body;
        //if there are errors return and request the errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return response.status(400).json({ errors: errors.array() });
        }

        const note = new Note({
            title, description, tag, user: req.user.id
        })
        const savedNote = await note.save();
        response.json(savedNote)
    } catch (error) {
        console.error(error.message);
        response.status(500).send("Internal Server Error");
    }
})

//ROUTE 3: Update and Existing Note: PUT "/api/auth/updatenote".login required
router.put('/updatenote/:id', fetchuser, async (req, response) => {
    const {title, description, tag} = req.body;
    try {
    //create a newNote object 

    const newNote = {};

    if(title){
        newNote.title = title;
    }
    if(description){
        newNote.description = description;
    }
    if(tag){
        newNote.tag = tag;
    }

    //find the note to be updated and update it
        let note = await Note.findById(req.params.id);
        if(!note){
            return response.status(404).send("Not Found");
        }
        if(note.user.toString() !== req.user.id){
            return response.status(401).send("Not Allowed");
        }

        note = await Note.findByIdAndUpdate(req.params.id, {$set: newNote}, {new: true});
        response.json({note});
    } catch (error) {
        console.error(error.message);
        response.status(500).send("Internal Server Error");
    }
})

//ROUTE 4: Delete and Existing Note: delete "/api/auth/deletenote".login required
router.delete('/deletenote/:id', fetchuser, async (req, response) => {
    try {
    //find the note to be deleted and delete it
        let note = await Note.findById(req.params.id);
        if(!note){
            return response.status(404).send("Not Found");
        }
        //allow deletion only user own this note
        if(note.user.toString() !== req.user.id){
            return response.status(401).send("Not Allowed");
        }

        note = await Note.findByIdAndDelete(req.params.id);
        response.json({"Success": "Note has been deleted", note: note});
    } catch (error) {
        console.error(error.message);
        response.status(500).send("Internal Server Error");
    }
})
module.exports = router