const Contact = require('../models/Contact');

// Create contact details
const createContact = async (req, res) => {
  try {
    const { address, mobile, email } = req.body;

    // Check if contact already exists
    const existingContact = await Contact.findOne();
    if (existingContact) {
      return res.status(400).json({ 
        error: "Contact details already exist. Please update instead." 
      });
    }

    const contact = new Contact({
      address,
      mobile,
      email
    });

    const savedContact = await contact.save();
    res.status(201).json({
      message: "Contact details created successfully",
      contact: savedContact
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error creating contact details" });
  }
};

// Get contact details
const getContact = async (req, res) => {
  try {
    const contact = await Contact.findOne();
    
    if (!contact) {
        console.log("Not Found : " , contact)
      return res.status(404).json({ 
        message: "No contact details found" 
      });
    }

    res.status(200).json(contact);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching contact details" });
  }
};

// Update contact details
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { address, mobile, email } = req.body;

    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      { 
        address, 
        mobile, 
        email,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );

    if (!updatedContact) {
      return res.status(404).json({ error: "Contact not found" });
    }

    res.status(200).json({
      message: "Contact details updated successfully",
      contact: updatedContact
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error updating contact details" });
  }
};

module.exports = {
  createContact,
  getContact,
  updateContact
};