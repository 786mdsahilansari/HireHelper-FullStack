import { getTaskById, updateTask } from '../api/taskAPI';
import './AddTask.css';
import LocationSelector from '../components/LocationSelector';

const EditTask = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    category: '',
    picture: null,
    locationCoordinates: null
  });

  useEffect(() => {
    loadTask();
  }, [id]);

  const loadTask = async () => {
    try {
      const response = await getTaskById(id);
      const task = response.task;
      setFormData({
        title: task.title,
        description: task.description,
        location: task.location,
        startDate: task.startDate.split('T')[0],
        startTime: task.startTime,
        endDate: task.endDate ? task.endDate.split('T')[0] : '',
        endTime: task.endTime || '',
        category: task.category || '',
        picture: null,
        locationCoordinates: task.locationCoordinates ? task.locationCoordinates.coordinates : null
      });
      setLoading(false);
    } catch (error) {
      toast.error(error.message || 'Failed to load task');
      navigate('/dashboard/my-tasks');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB');
        return;
      }
      setFormData(prev => ({
        ...prev,
        picture: file
      }));
      toast.success(`Image "${file.name}" selected`);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      picture: null
    }));
    const fileInput = document.getElementById('picture');
    if (fileInput) fileInput.value = '';
    toast.info('Image removed');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a task title');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Please enter a task description');
      return;
    }
    if (!formData.location.trim()) {
      toast.error('Please enter a location');
      return;
    }
    if (!formData.startDate) {
      toast.error('Please select a start date');
      return;
    }
    if (!formData.startTime) {
      toast.error('Please select a start time');
      return;
    }

    if (formData.endDate && formData.endTime) {
      const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`);
      const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`);

      if (endDateTime <= startDateTime) {
        toast.error('End date/time must be after start date/time');
        return;
      }
    }

    if (formData.picture) {
      const reader = new FileReader();
      reader.onloadend = () => {
        saveTask(reader.result);
      };
      reader.readAsDataURL(formData.picture);
    } else {
      saveTask(null);
    }
  };

  const saveTask = async (imageUrl) => {
    try {
      const taskData = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        startDate: formData.startDate,
        startTime: formData.startTime,
        endDate: formData.endDate || undefined,
        endTime: formData.endTime || undefined,
        category: formData.category || undefined,
        imageUrl: imageUrl || undefined,
        locationCoordinates: formData.locationCoordinates
      };

      await updateTask(id, taskData);
      toast.success('Task updated successfully!');
      setTimeout(() => {
        navigate('/dashboard/my-tasks');
      }, 500);
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error(error.message || 'Failed to update task');
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/my-tasks');
  };

  if (loading) {
    return <div className="add-task-page"><div className="add-task-container">Loading...</div></div>;
  }

  return (
    <div className="add-task-page">
      <div className="add-task-container">
        <form onSubmit={handleSubmit} className="add-task-form">
          <div className="form-group">
            <label htmlFor="title">Task Title</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Help moving furniture"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what help you need..."
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Text Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Downtown Seattle, WA"
              required
            />
          </div>

          <div className="form-group">
            <label>Map Location</label>
            <LocationSelector
              onLocationChange={(coords) => setFormData(prev => ({ ...prev, locationCoordinates: coords }))}
              initialPosition={formData.locationCoordinates}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="startTime">Start Time</label>
              <input
                type="time"
                id="startTime"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="endDate">End Date (Optional)</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="endTime">End Time (Optional)</label>
              <input
                type="time"
                id="endTime"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select a category</option>
              <option value="cleaning">Cleaning</option>
              <option value="gardening">Gardening</option>
              <option value="painting">Painting</option>
              <option value="moving">Moving/Furniture</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="assembly">Assembly</option>
              <option value="delivery">Delivery</option>
              <option value="pets">Pet Care</option>
              <option value="childcare">Childcare</option>
              <option value="tutoring">Tutoring</option>
              <option value="tech">Tech Support</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="picture">Task Image (Optional)</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                id="picture"
                name="picture"
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
              />
              <label htmlFor="picture" className="file-label">
                Choose file
              </label>
              <span className="file-name-display">
                {formData.picture ? formData.picture.name : 'No file selected'}
              </span>
              {formData.picture && (
                <button type="button" onClick={removeImage} className="clear-file-btn" title="Remove file">
                  ×
                </button>
              )}
            </div>
            <small className="file-hint">Supported formats: JPG, PNG, GIF (Max 10MB)</small>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Update Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTask;
