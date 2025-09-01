import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  Box,
  Typography,
  Container,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';

const API_URL = 'http://localhost:8080';

function App() {
  const [photos, setPhotos] = useState([]);
  const [newPhoto, setNewPhoto] = useState({ name: '', dob: '' });
  const [photoCount, setPhotoCount] = useState(10);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    fetchPhotos();
  }, []);

  const fetchPhotos = async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setPhotos(data);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPhoto(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newPhoto)
      });

      if (!response.ok) throw new Error('Failed to add photo');
      
      fetchPhotos();
      setNewPhoto({ name: '', dob: '' });
    } catch (error) {
      console.error('Error adding photo:', error);
    }
  };


  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete photo');
      
      setPhotos(photos.filter(photo => photo.id !== id));
    } catch (error) {
      console.error('Error deleting photo:', error);
    }
  };


  const handleEditClick = (photo, e) => {
    e.stopPropagation();
    setEditingPhoto({ ...photo });
    setOpenDialog(true);
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_URL}/${editingPhoto.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingPhoto)
      });

      if (!response.ok) throw new Error('Failed to update photo');
      
      setPhotos(photos.map(photo => 
        photo.id === editingPhoto.id ? editingPhoto : photo
      ));
      
      setOpenDialog(false);
    } catch (error) {
      console.error('Error updating photo:', error);
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditingPhoto(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleViewImage = async (photo) => {
    try {
      const imageUrl = `${API_URL}/image/${photo.name}`;
      const response = await fetch(imageUrl);
      if (response.ok) {
        setSelectedImage(imageUrl);
        setOpenImageDialog(true);
      } else {
        console.error('Image not found');
      }
    } catch (error) {
      console.error('Error loading image:', error);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Фото
      </Typography>

      <Box component="form" onSubmit={handleSubmit} sx={{ mb: 4, display: 'flex', gap: 2 }}>
        <TextField
          label="Name"
          name="name"
          value={newPhoto.name}
          onChange={handleInputChange}
          required
          fullWidth
        />
        <TextField
          label="Date of Birth"
          name="dob"
          type="date"
          value={newPhoto.dob}
          onChange={handleInputChange}
          InputLabelProps={{ shrink: true }}
          required
          fullWidth
        />
        <Button
          type="submit"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={{ minWidth: 120 }}
        >
          Добавить
        </Button>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Button variant="outlined" onClick={() => setPhotoCount(10)} sx={{ mr: 1 }}>10</Button>
        <Button variant="outlined" onClick={() => setPhotoCount(50)} sx={{ mr: 1 }}>50</Button>
        <Button variant="outlined" onClick={() => setPhotoCount(100)} sx={{ mr: 1 }}>100</Button>
        <Button variant="outlined" onClick={() => setPhotoCount(photos.length)}>Все</Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Имя</TableCell>
              <TableCell>Дата</TableCell>
              <TableCell>Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {photos.slice(0, photoCount).map((photo) => (
              <TableRow 
                key={photo.id} 
                hover 
                onClick={() => handleViewImage(photo)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>{photo.id}</TableCell>
                <TableCell>{photo.name}</TableCell>
                <TableCell>{photo.dob}</TableCell>
                <TableCell>
                  <IconButton 
                    onClick={(e) => handleEditClick(photo, e)}
                    color="primary"
                    aria-label="edit"
                    sx={{ mr: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    onClick={(e) => handleDelete(photo.id, e)}
                    color="error"
                    aria-label="delete"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Редактировать фото</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <TextField
              label="Name"
              name="name"
              value={editingPhoto?.name || ''}
              onChange={handleEditInputChange}
              fullWidth
              sx={{ mb: 3 }}
            />
            <TextField
              label="Date of Birth"
              name="dob"
              type="date"
              value={editingPhoto?.dob || ''}
              onChange={handleEditInputChange}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
          <Button onClick={handleUpdate} variant="contained" color="primary">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog 
        open={openImageDialog} 
        onClose={() => setOpenImageDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Просмотр изображения</DialogTitle>
        <DialogContent>
          <Box
            component="img"
            src={selectedImage}
            alt="Просмотр фото"
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: '70vh',
              objectFit: 'contain'
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImageDialog(false)}>Закрыть</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default App;