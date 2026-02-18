import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAgentAuth } from '../contexts/AgentAuthContext';
import { getAgentDashboardUrl, validateAgentSlug, agentNameToSlug } from '../utils/agentUtils';
import Header from '../components/Header';
import dayjs from 'dayjs';
import agentService from '../services/agentService';
import agentPropertyRequestService from '../services/agentPropertyRequestService';
import visitRequestService from '../services/visitRequestService';
import memoryNoteService from '../services/memoryNoteService';
import {
  Layout,
  Button,
  Space,
  Select,
  Typography,
  Row,
  Col,
  Card,
  Badge,
  Modal,
  Form,
  Input,
  DatePicker,
  TimePicker,
  message,
  Popover,
  Divider,
  Checkbox,
  Calendar,
  Dropdown,
  Drawer
} from 'antd';
import {
  MenuOutlined,
  LeftOutlined,
  RightOutlined,
  SearchOutlined,
  QuestionCircleOutlined,
  SettingOutlined,
  PlusOutlined,
  CheckOutlined,
  CalendarOutlined,
  UserOutlined,
  HomeOutlined,
  MessageOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  BookOutlined
} from '@ant-design/icons';
import type { Dayjs as DayjsType } from 'dayjs';

const { Header: AntHeader, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface CalendarEvent {
  id: string;
  title: string;
  start: DayjsType;
  end: DayjsType;
  type: 'appointment' | 'task' | 'meeting' | 'property-view';
  color: string;
  description?: string;
  clientName?: string;
  propertyAddress?: string;
  memoryNoteId?: string; // ID of the memory note if this is a memory note
}

const AgentCalendarPage: React.FC = () => {
  const navigate = useNavigate();
  const { agentName } = useParams<{ agentName?: string }>();
  const location = useLocation();
  const { agent } = useAgentAuth();
  
  // Validate URL matches logged-in agent and redirect if needed
  useEffect(() => {
    if (agent && agentName) {
      // Check if URL agentName matches the logged-in agent's name
      if (!validateAgentSlug(agentName, agent.name)) {
        // Redirect to correct agent-specific calendar URL
        const correctUrl = `${getAgentDashboardUrl(agent.name)}/calendar`;
        navigate(correctUrl, { replace: true });
        return;
      }
    } else if (agent && !agentName && location.pathname === '/agent-dashboard/calendar') {
      // Legacy route - redirect to agent-specific URL
      const correctUrl = `${getAgentDashboardUrl(agent.name)}/calendar`;
      navigate(correctUrl, { replace: true });
      return;
    }
  }, [agent, agentName, navigate, location.pathname]);
  const [currentDate, setCurrentDate] = useState<DayjsType>(dayjs());
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'day'>('week');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [appointmentModalVisible, setAppointmentModalVisible] = useState(false);
  const [memoryNotesModalVisible, setMemoryNotesModalVisible] = useState(false);
  const [viewMemoryNoteModalVisible, setViewMemoryNoteModalVisible] = useState(false);
  const [selectedMemoryNote, setSelectedMemoryNote] = useState<any>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [form] = Form.useForm();
  const [taskForm] = Form.useForm();
  const [appointmentForm] = Form.useForm();
  const [memoryNotesForm] = Form.useForm();
  const [selectedDateTime, setSelectedDateTime] = useState<{ date: DayjsType; hour: number } | null>(null);
  
  // Mobile detection
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Get start and end of current week
  const weekStart = currentDate.startOf('week');
  const weekEnd = currentDate.endOf('week');
  const weekDays = Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day'));

  // Generate time slots (all 24 hours: 12 AM to 11 PM)
  const timeSlots = Array.from({ length: 24 }, (_, i) => i); // 0 = 12 AM, 23 = 11 PM

  const [loading, setLoading] = useState(false);

  // Load real calendar events from API on mount and when date changes
  useEffect(() => {
    loadCalendarEvents();
  }, []); // Only load once on mount - events should persist across date changes

  const loadCalendarEvents = async () => {
    setLoading(true);
    try {
      const calendarEvents: CalendarEvent[] = [];

      // Load property requests with move-in dates
      try {
        const propertyRequestsResponse = await agentPropertyRequestService.getAllPropertyRequests();
        if (propertyRequestsResponse.success && propertyRequestsResponse.data) {
          const data = propertyRequestsResponse.data;
          const propertyRequestsArray = Array.isArray(data.propertyRequests) ? data.propertyRequests : [];
          propertyRequestsArray.forEach((request: any) => {
            if (request.moveInDate) {
              const moveInDate = dayjs(request.moveInDate);
              calendarEvents.push({
                id: `property-request-${request._id}`,
                title: `Property Request - ${request.city || 'Location TBD'}`,
                start: moveInDate.hour(10).minute(0),
                end: moveInDate.hour(11).minute(0),
                type: 'property-view',
                color: '#fa8c16',
                clientName: request.customerName || 'Client',
                propertyAddress: request.city || '',
                description: `Layout: ${request.layout || 'N/A'}, Budget: ¥${request.rentBudget || 'N/A'}`
              });
            }
          });
        }
      } catch (error) {
        console.error('Error loading property requests:', error);
      }

      // Load tasks with due dates from MongoDB
      try {
        const tasksResponse = await agentService.getAgentTasks();
        console.log('📋 Tasks API response:', {
          success: tasksResponse.success,
          dataLength: tasksResponse.data?.length || 0,
          data: tasksResponse.data
        });
        if (tasksResponse.success && tasksResponse.data && Array.isArray(tasksResponse.data)) {
          console.log(`📋 Processing ${tasksResponse.data.length} tasks from API`);
          tasksResponse.data.forEach((task: any) => {
            if (task.dueDate) {
              const dueDate = dayjs(task.dueDate);
              let color = '#722ed1';
              if (task.type === 'meeting') color = '#52c41a';
              else if (task.type === 'property-viewing') color = '#1890ff';
              else if (task.type === 'follow-up') color = '#fa8c16';
              else if (task.type === 'appointment') color = '#fa8c16';
              else if (task.type === 'event') color = '#722ed1';

              // Parse start and end times if available
              let startHour = 14, startMinute = 0;
              let endHour = 15, endMinute = 0;
              
              if (task.startTime) {
                const timeParts = task.startTime.split(':');
                startHour = parseInt(timeParts[0]) || 14;
                startMinute = parseInt(timeParts[1]) || 0;
              }
              
              if (task.endTime) {
                const timeParts = task.endTime.split(':');
                endHour = parseInt(timeParts[0]) || 15;
                endMinute = parseInt(timeParts[1]) || 0;
              }

              calendarEvents.push({
                id: `task-${task._id || task.id || Date.now()}`,
                title: task.title || 'Task',
                start: dueDate.hour(startHour).minute(startMinute),
                end: dueDate.hour(endHour).minute(endMinute),
                type: task.type === 'property-viewing' ? 'property-view' : task.type === 'meeting' ? 'meeting' : task.type === 'appointment' ? 'appointment' : task.type === 'event' ? 'appointment' : 'task',
                color: color,
                clientName: task.clientName || '',
                propertyAddress: task.propertyAddress || '',
                description: task.description || ''
              });
            }
          });
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
        // Continue even if tasks fail to load
      }

      // Load visit requests (appointments)
      try {
        const visitRequestsResponse = await visitRequestService.getMyVisitRequests();
        if (visitRequestsResponse.success && visitRequestsResponse.data) {
          visitRequestsResponse.data.forEach((visit: any) => {
            if (visit.preferredDate) {
              const visitDate = dayjs(visit.preferredDate);
              const timeParts = visit.preferredTime ? visit.preferredTime.split(':') : [14, 0];
              const hour = parseInt(timeParts[0]) || 14;
              const minute = parseInt(timeParts[1]) || 0;

              calendarEvents.push({
                id: `visit-${visit._id}`,
                title: `Property Visit - ${visit.apartmentTitle || 'Property'}`,
                start: visitDate.hour(hour).minute(minute),
                end: visitDate.hour(hour + 1).minute(minute),
                type: 'property-view',
                color: '#1890ff',
                clientName: visit.userName || 'Client',
                propertyAddress: visit.apartmentLocation || '',
                description: visit.additionalNotes || ''
              });
            }
          });
        }
      } catch (error) {
        console.error('Error loading visit requests:', error);
      }

      // Load memory notes
      try {
        const memoryNotesResponse = await memoryNoteService.getMemoryNotes();
        if (memoryNotesResponse.success && memoryNotesResponse.data && Array.isArray(memoryNotesResponse.data)) {
          console.log('📝 Loading memory notes from API:', memoryNotesResponse.data.length);
          memoryNotesResponse.data.forEach((note: any) => {
            if (note.date) {
              // Parse date properly - handle both string and Date objects
              const noteDate = dayjs(note.date);
              if (!noteDate.isValid()) {
                console.warn('⚠️ Invalid date for memory note:', note.date, note._id);
                return;
              }
              
              // Use time from note if available, otherwise default to 14:00
              let hour = 14, minute = 0;
              if (note.time) {
                const timeParts = note.time.split(':');
                hour = parseInt(timeParts[0]) || 14;
                minute = parseInt(timeParts[1]) || 0;
              }
              
              // Create dayjs objects for start and end times (clone to avoid mutation)
              const startTime = noteDate.clone().hour(hour).minute(minute).second(0).millisecond(0);
              const endTime = startTime.clone().add(1, 'hour');
              
              calendarEvents.push({
                id: `memory-note-${note._id || note.id || Date.now()}`,
                title: note.title || 'Memory Note',
                start: startTime,
                end: endTime,
                type: 'task',
                color: '#722ed1',
                description: note.content || '',
                memoryNoteId: note._id || note.id // Store the memory note ID
              });
              
              console.log('✅ Loaded memory note:', {
                id: note._id,
                title: note.title,
                date: noteDate.format('YYYY-MM-DD'),
                time: `${hour}:${minute}`,
                start: startTime.format('YYYY-MM-DD HH:mm')
              });
            }
          });
          console.log(`✅ Total memory notes loaded: ${memoryNotesResponse.data.length}`);
        }
      } catch (error) {
        console.error('Error loading memory notes:', error);
        // Continue even if memory notes fail to load
      }

      // Replace events with API data (don't merge - API is source of truth)
      // This ensures all saved items appear after refresh
      console.log(`✅ Calendar events loaded: ${calendarEvents.length} from API`);
      console.log('📅 Event IDs:', calendarEvents.map(e => e.id));
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error loading calendar events:', error);
      message.error('Failed to load calendar events');
    } finally {
      setLoading(false);
    }
  };

  const handlePrevWeek = () => {
    setCurrentDate(currentDate.subtract(1, 'week'));
  };

  const handleNextWeek = () => {
    setCurrentDate(currentDate.add(1, 'week'));
  };

  const handleToday = () => {
    setCurrentDate(dayjs());
  };

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    form.resetFields();
    setEventModalVisible(true);
  };

  const handleCreateTask = () => {
    taskForm.resetFields();
    // Pre-fill date if a cell was clicked
    if (selectedDateTime) {
      const { date } = selectedDateTime;
      taskForm.setFieldsValue({
        dueDate: date
      });
    }
    setTaskModalVisible(true);
  };

  const handleCreateAppointment = () => {
    appointmentForm.resetFields();
    // Pre-fill date and time if a cell was clicked
    if (selectedDateTime) {
      const { date, hour } = selectedDateTime;
      appointmentForm.setFieldsValue({
        date: date,
        startTime: dayjs().hour(hour).minute(0)
      });
    }
    setAppointmentModalVisible(true);
  };

  const handleCreateMemoryNotes = () => {
    memoryNotesForm.resetFields();
    // Pre-fill date and time if a cell was clicked
    if (selectedDateTime) {
      const { date, hour } = selectedDateTime;
      memoryNotesForm.setFieldsValue({
        date: date,
        time: dayjs().hour(hour).minute(0)
      });
    }
    setMemoryNotesModalVisible(true);
  };

  const handleEventSubmit = async (values: any) => {
    try {
      const eventDate = values.date || dayjs();
      const startTime = values.startTime || dayjs().hour(14).minute(0);
      const endTime = values.endTime || dayjs().hour(15).minute(0);
      
      // Determine task type for MongoDB
      let taskType: 'follow-up' | 'meeting' | 'property-viewing' | 'documentation' | 'other' | 'event' | 'appointment' = 'other';
      if (values.type === 'task') {
        taskType = 'other';
      } else if (values.type === 'meeting') {
        taskType = 'meeting';
      } else if (values.type === 'property-view') {
        taskType = 'property-viewing';
      } else if (values.type === 'appointment') {
        taskType = 'appointment';
      } else {
        taskType = 'event';
      }
      
      // Create task/event in MongoDB
      const taskData: Partial<import('../services/agentService').Task> = {
        title: values.title,
        description: values.description || '',
        type: taskType,
        priority: 'medium' as const,
        status: 'pending' as const,
        dueDate: eventDate.format('YYYY-MM-DD'),
        startTime: startTime.format('HH:mm'),
        endTime: endTime.format('HH:mm'),
        clientId: '',
        clientName: values.clientName || '',
        propertyAddress: values.propertyAddress || ''
      };
      
      const result = await agentService.addTask(taskData);
      
      // Determine color based on type
      let color = '#722ed1';
      if (values.type === 'meeting') color = '#52c41a';
      else if (values.type === 'property-view') color = '#1890ff';
      else if (values.type === 'appointment') color = '#fa8c16';
      
      if (result.success) {
        message.success(`${values.type === 'task' ? 'Task' : 'Event'} created successfully and saved to MongoDB`);
        
        // Add to calendar immediately with the ID from the API response
        const taskDataAny = result.data as any;
        const newEvent: CalendarEvent = {
          id: `task-${taskDataAny?._id || taskDataAny?.id || Date.now()}`,
          title: values.title,
          start: eventDate.hour(startTime.hour()).minute(startTime.minute()),
          end: eventDate.hour(endTime.hour()).minute(endTime.minute()),
          type: values.type === 'property-view' ? 'property-view' : values.type === 'meeting' ? 'meeting' : values.type === 'appointment' ? 'appointment' : 'task',
          color: color,
          description: values.description,
          clientName: values.clientName,
          propertyAddress: values.propertyAddress
        };
        setEvents(prev => [...prev, newEvent]);
        
        // Reload events from API after a delay to ensure database is committed
        setTimeout(async () => {
          await loadCalendarEvents();
        }, 1000);
      } else {
        message.error(`Failed to save ${values.type === 'task' ? 'task' : 'event'}: ${result.message || 'Unknown error'}`);
      }
      
      setEventModalVisible(false);
      form.resetFields();
      setSelectedDateTime(null); // Clear selected date/time after creating
    } catch (error) {
      console.error('Error creating event:', error);
      message.error('Failed to create event');
    }
  };

  const getEventsForTimeSlot = (day: DayjsType, hour: number) => {
    return events.filter(event => {
      const eventStart = event.start;
      const eventEnd = event.end;
      return eventStart.isSame(day, 'day') && 
             eventStart.hour() <= hour && 
             eventEnd.hour() >= hour;
    });
  };

  const formatTime = (hour: number) => {
    if (hour === 0) return '12 AM';
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return '12 PM';
    return `${hour - 12} PM`;
  };

  const getEventPosition = (event: CalendarEvent, hour: number) => {
    const startMinutes = event.start.hour() * 60 + event.start.minute();
    const endMinutes = event.end.hour() * 60 + event.end.minute();
    const slotStartMinutes = hour * 60;
    const slotEndMinutes = (hour + 1) * 60;
    
    const top = Math.max(0, (startMinutes - slotStartMinutes) / 60 * 100);
    const height = Math.min(100, (endMinutes - slotStartMinutes) / 60 * 100) - top;
    
    return { top: `${top}%`, height: `${Math.max(height, 5)}%` };
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#fff' }}>
      {/* Use the same Header component as home page */}
      <Header />
      
      {/* Calendar Navigation Bar */}
      <div
        style={{
          background: '#fff',
          borderBottom: '1px solid #e0e0e0',
          padding: isMobile ? '8px 12px' : '0 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: isMobile ? 'auto' : 64,
          minHeight: isMobile ? 56 : 64,
          marginTop: isMobile ? '0' : '64px', // No gap on mobile
          position: 'sticky',
          top: isMobile ? '56px' : '64px',
          zIndex: 999,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
          gap: isMobile ? '8px' : '0'
        }}
      >
        <Space size={isMobile ? 'small' : 'middle'} wrap={isMobile}>
          {isMobile && (
            <Button 
              type="text" 
              icon={<MenuOutlined />} 
              onClick={() => setSidebarVisible(true)}
              size="small"
            />
          )}
          <Space size={isMobile ? 'small' : 'middle'}>
            <CalendarOutlined style={{ fontSize: isMobile ? 16 : 20, color: '#1a73e8' }} />
            <Title level={isMobile ? 5 : 4} style={{ margin: 0, color: '#202124', fontSize: isMobile ? '14px' : '20px' }}>
              {isMobile ? 'Calendar' : 'Calendar'}
            </Title>
          </Space>
        </Space>

        {!isMobile && (
          <Space>
            <Button onClick={handleToday} size="small">Today</Button>
            <Button icon={<LeftOutlined />} onClick={handlePrevWeek} size="small" />
            <Button icon={<RightOutlined />} onClick={handleNextWeek} size="small" />
            <Text strong style={{ minWidth: 200, textAlign: 'center', fontSize: '14px' }}>
              {weekStart.format('MMM YYYY')} – {weekEnd.format('MMM YYYY')}
            </Text>
          </Space>
        )}

        {isMobile ? (
          <Space size="small" wrap>
            <Button onClick={handleToday} size="small">Today</Button>
            <Button icon={<LeftOutlined />} onClick={handlePrevWeek} size="small" />
            <Button icon={<RightOutlined />} onClick={handleNextWeek} size="small" />
            <Select
              value={viewMode}
              onChange={setViewMode}
              size="small"
              style={{ width: 80 }}
            >
              <Option value="day">Day</Option>
              <Option value="week">Week</Option>
              <Option value="month">Month</Option>
            </Select>
          </Space>
        ) : (
          <Space>
            <Button type="text" icon={<SearchOutlined />} />
            <Button type="text" icon={<QuestionCircleOutlined />} />
            <Button type="text" icon={<SettingOutlined />} />
            <Select
              value={viewMode}
              onChange={setViewMode}
              style={{ width: 100 }}
            >
              <Option value="day">Day</Option>
              <Option value="week">Week</Option>
              <Option value="month">Month</Option>
            </Select>
            <Button type="text" icon={<CalendarOutlined />} />
            <Button type="text" icon={<CheckOutlined />} />
            <Button type="text" icon={<UserOutlined />} />
          </Space>
        )}
        
        {isMobile && (
          <div style={{ width: '100%', textAlign: 'center', marginTop: '4px' }}>
            <Text strong style={{ fontSize: '12px' }}>
              {weekStart.format('MMM YYYY')} – {weekEnd.format('MMM YYYY')}
            </Text>
          </div>
        )}
      </div>

      <Layout>
        {/* Left Sidebar - Desktop */}
        {!isMobile && (
          <Sider
            width={280}
            style={{
              background: '#fff',
              borderRight: '1px solid #e0e0e0',
              padding: '16px'
            }}
          >
          <Dropdown
            menu={{
              items: [
                {
                  key: 'event',
                  label: 'Event',
                  icon: <CalendarOutlined />,
                  onClick: () => handleCreateEvent()
                },
                {
                  key: 'task',
                  label: 'Task',
                  icon: <CheckOutlined />,
                  onClick: () => handleCreateTask()
                },
                {
                  key: 'appointment',
                  label: 'Appointment schedule',
                  icon: <CalendarOutlined />,
                  onClick: () => handleCreateAppointment()
                },
                {
                  key: 'memory-notes',
                  label: 'Memory Notes',
                  icon: <BookOutlined />,
                  onClick: () => handleCreateMemoryNotes()
                }
              ]
            }}
            trigger={['click']}
            placement="bottomLeft"
          >
            <Button
              type="primary"
              icon={<PlusOutlined />}
              block
              size="large"
              style={{ marginBottom: 16 }}
            >
              Create
            </Button>
          </Dropdown>

          <Card
            title={currentDate.format('MMMM YYYY')}
            size="small"
            style={{ marginBottom: 16 }}
          >
            <Calendar
              fullscreen={false}
              value={currentDate}
              onSelect={(date) => {
                setCurrentDate(date);
              }}
              headerRender={({ value, onChange }) => {
                const year = value.year();
                const month = value.month();
                const monthOptions = [];
                const yearOptions = [];

                // Generate month options
                for (let i = 0; i < 12; i++) {
                  const monthDate = value.clone().month(i);
                  monthOptions.push(
                    <Option key={i} value={i}>
                      {monthDate.format('MMM')}
                    </Option>
                  );
                }

                // Generate year options (current year ± 5 years)
                for (let i = year - 5; i <= year + 5; i++) {
                  yearOptions.push(
                    <Option key={i} value={i}>
                      {i}
                    </Option>
                  );
                }

                return (
                  <div style={{ padding: '4px 8px', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <Select
                      size="small"
                      value={year}
                      onChange={(newYear) => {
                        const newValue = value.clone().year(newYear);
                        onChange(newValue);
                      }}
                      style={{ flex: 1, fontSize: 12 }}
                    >
                      {yearOptions}
                    </Select>
                    <Select
                      size="small"
                      value={month}
                      onChange={(newMonth) => {
                        const newValue = value.clone().month(newMonth);
                        onChange(newValue);
                      }}
                      style={{ flex: 1, fontSize: 12 }}
                    >
                      {monthOptions}
                    </Select>
                  </div>
                );
              }}
              style={{ border: 'none' }}
            />
          </Card>

          <Input
            placeholder="Search for people"
            prefix={<SearchOutlined />}
            style={{ marginBottom: 16 }}
          />

          <div style={{ marginBottom: 16 }}>
            <Text strong>My calendars</Text>
            <div style={{ marginTop: 8 }}>
              <Space>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: '#1a73e8' }} />
                <Checkbox defaultChecked />
                <Text>Agent Calendar</Text>
              </Space>
            </div>
            <div style={{ marginTop: 8 }}>
              <Space>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: '#52c41a' }} />
                <Checkbox defaultChecked />
                <Text>Appointments</Text>
              </Space>
            </div>
            <div style={{ marginTop: 8 }}>
              <Space>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: '#fa8c16' }} />
                <Checkbox defaultChecked />
                <Text>Property Views</Text>
              </Space>
            </div>
          </div>
        </Sider>
        )}

        {/* Mobile Sidebar Drawer */}
        {isMobile && (
          <Drawer
            title="Calendar Options"
            placement="left"
            onClose={() => setSidebarVisible(false)}
            open={sidebarVisible}
            width={280}
            bodyStyle={{ padding: '16px' }}
          >
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'event',
                    label: 'Event',
                    icon: <CalendarOutlined />,
                    onClick: () => {
                      handleCreateEvent();
                      setSidebarVisible(false);
                    }
                  },
                  {
                    key: 'task',
                    label: 'Task',
                    icon: <CheckOutlined />,
                    onClick: () => {
                      handleCreateTask();
                      setSidebarVisible(false);
                    }
                  },
                  {
                    key: 'appointment',
                    label: 'Appointment schedule',
                    icon: <CalendarOutlined />,
                    onClick: () => {
                      handleCreateAppointment();
                      setSidebarVisible(false);
                    }
                  },
                  {
                    key: 'memory-notes',
                    label: 'Memory Notes',
                    icon: <BookOutlined />,
                    onClick: () => {
                      handleCreateMemoryNotes();
                      setSidebarVisible(false);
                    }
                  }
                ]
              }}
              trigger={['click']}
              placement="bottomLeft"
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                block
                size="large"
                style={{ marginBottom: 16 }}
              >
                Create
              </Button>
            </Dropdown>

            <Card
              title={currentDate.format('MMMM YYYY')}
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Calendar
                fullscreen={false}
                value={currentDate}
                onSelect={(date) => {
                  setCurrentDate(date);
                }}
                headerRender={({ value, onChange }) => {
                  const year = value.year();
                  const month = value.month();
                  const monthOptions = [];
                  const yearOptions = [];

                  for (let i = 0; i < 12; i++) {
                    const monthDate = value.clone().month(i);
                    monthOptions.push(
                      <Option key={i} value={i}>
                        {monthDate.format('MMM')}
                      </Option>
                    );
                  }

                  for (let i = year - 5; i <= year + 5; i++) {
                    yearOptions.push(
                      <Option key={i} value={i}>
                        {i}
                      </Option>
                    );
                  }

                  return (
                    <div style={{ padding: '4px 8px', display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <Select
                        size="small"
                        value={year}
                        onChange={(newYear) => {
                          const newValue = value.clone().year(newYear);
                          onChange(newValue);
                        }}
                        style={{ flex: 1, fontSize: 12 }}
                      >
                        {yearOptions}
                      </Select>
                      <Select
                        size="small"
                        value={month}
                        onChange={(newMonth) => {
                          const newValue = value.clone().month(newMonth);
                          onChange(newValue);
                        }}
                        style={{ flex: 1, fontSize: 12 }}
                      >
                        {monthOptions}
                      </Select>
                    </div>
                  );
                }}
                style={{ border: 'none' }}
              />
            </Card>

            <Input
              placeholder="Search for people"
              prefix={<SearchOutlined />}
              style={{ marginBottom: 16 }}
              size="small"
            />

            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: '14px' }}>My calendars</Text>
              <div style={{ marginTop: 8 }}>
                <Space>
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: '#1a73e8' }} />
                  <Checkbox defaultChecked />
                  <Text style={{ fontSize: '12px' }}>Agent Calendar</Text>
                </Space>
              </div>
              <div style={{ marginTop: 8 }}>
                <Space>
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: '#52c41a' }} />
                  <Checkbox defaultChecked />
                  <Text style={{ fontSize: '12px' }}>Appointments</Text>
                </Space>
              </div>
              <div style={{ marginTop: 8 }}>
                <Space>
                  <div style={{ width: 12, height: 12, borderRadius: 2, background: '#fa8c16' }} />
                  <Checkbox defaultChecked />
                  <Text style={{ fontSize: '12px' }}>Property Views</Text>
                </Space>
              </div>
            </div>
          </Drawer>
        )}

        {/* Main Calendar Content */}
        <Content style={{ background: '#fff', overflow: 'auto' }}>
          <div style={{ padding: isMobile ? '8px' : '16px' }}>
            {/* Week Header */}
            <div style={{ 
              display: 'flex', 
              borderBottom: '1px solid #e0e0e0', 
              position: 'sticky', 
              top: 0, 
              background: '#fff', 
              zIndex: 10,
              overflowX: isMobile ? 'auto' : 'visible',
              minWidth: isMobile ? '600px' : 'auto'
            }}>
              <div style={{ 
                width: isMobile ? 60 : 80, 
                padding: isMobile ? '4px' : '8px', 
                borderRight: '1px solid #e0e0e0',
                flexShrink: 0
              }}>
                <Text type="secondary" style={{ fontSize: isMobile ? 10 : 12 }}>GMT+09</Text>
              </div>
              {weekDays.map((day, index) => (
                <div
                  key={index}
                  style={{
                    flex: 1,
                    minWidth: isMobile ? 80 : 'auto',
                    padding: isMobile ? '4px' : '8px',
                    borderRight: '1px solid #e0e0e0',
                    textAlign: 'center',
                    flexShrink: 0
                  }}
                >
                  <div style={{ fontSize: isMobile ? 9 : 11, color: '#5f6368', marginBottom: 4 }}>
                    {day.format('ddd').toUpperCase()}
                  </div>
                  <div
                    style={{
                      fontSize: isMobile ? 16 : 22,
                      fontWeight: day.isSame(dayjs(), 'day') ? 'bold' : 'normal',
                      color: day.isSame(dayjs(), 'day') ? '#1a73e8' : '#202124',
                      background: day.isSame(dayjs(), 'day') ? '#e8f0fe' : 'transparent',
                      borderRadius: '50%',
                      width: isMobile ? 28 : 36,
                      height: isMobile ? 28 : 36,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {day.date()}
                  </div>
                </div>
              ))}
            </div>

            {/* Time Slots Grid */}
            <div style={{ 
              position: 'relative',
              overflowX: isMobile ? 'auto' : 'visible',
              minWidth: isMobile ? '600px' : 'auto'
            }}>
              {timeSlots.map((hour) => (
                <div key={hour} style={{ 
                  display: 'flex', 
                  minHeight: isMobile ? 50 : 60, 
                  borderBottom: '1px solid #e0e0e0' 
                }}>
                  {/* Time Label */}
                  <div
                    style={{
                      width: isMobile ? 60 : 80,
                      padding: isMobile ? '4px' : '8px',
                      borderRight: '1px solid #e0e0e0',
                      textAlign: 'right',
                      fontSize: isMobile ? 10 : 12,
                      color: '#5f6368',
                      flexShrink: 0
                    }}
                  >
                    {formatTime(hour)}
                  </div>

                  {/* Day Columns */}
                  {weekDays.map((day, dayIndex) => {
                    const dayEvents = getEventsForTimeSlot(day, hour);
                    return (
                      <div
                        key={dayIndex}
                        style={{
                          flex: 1,
                          minWidth: isMobile ? 80 : 'auto',
                          borderRight: '1px solid #e0e0e0',
                          position: 'relative',
                          padding: isMobile ? '1px' : '2px',
                          cursor: 'pointer',
                          minHeight: isMobile ? 50 : 60,
                          flexShrink: 0
                        }}
                        onClick={() => {
                          // Set selected date and time when clicking on a cell
                          setSelectedDateTime({ date: day, hour });
                          // Open create event modal by default, user can change type
                          handleCreateEvent();
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f5f5f5';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <div
                          onClick={(e) => {
                            // Stop event propagation to prevent triggering cell click when clicking on events
                            e.stopPropagation();
                          }}
                          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10 }}
                        >
                          {dayEvents.map((event) => {
                            const position = getEventPosition(event, hour);
                            return (
                              <Popover
                                key={event.id}
                                content={
                                <div style={{ maxWidth: 250 }}>
                                  <Text strong>{event.title}</Text>
                                  {event.clientName && (
                                    <div style={{ marginTop: 8 }}>
                                      <UserOutlined /> {event.clientName}
                                    </div>
                                  )}
                                  {event.propertyAddress && (
                                    <div style={{ marginTop: 4 }}>
                                      <EnvironmentOutlined /> {event.propertyAddress}
                                    </div>
                                  )}
                                  <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                                    {event.start.format('MMM DD, h:mm A')} - {event.end.format('h:mm A')}
                                  </div>
                                  {event.description && (
                                    <div style={{ marginTop: 8 }}>
                                      <Text type="secondary">{event.description}</Text>
                                    </div>
                                  )}
                                </div>
                              }
                              trigger="hover"
                            >
                              <div
                                style={{
                                  position: 'absolute',
                                  top: position.top,
                                  height: position.height,
                                  left: 0,
                                  right: 0,
                                  background: event.color,
                                  color: '#fff',
                                  padding: isMobile ? '2px 4px' : '4px 8px',
                                  borderRadius: 4,
                                  fontSize: isMobile ? 10 : 12,
                                  cursor: 'pointer',
                                  overflow: 'hidden',
                                  zIndex: 5
                                }}
                                onClick={async () => {
                                  // Check if this is a memory note
                                  if (event.id.startsWith('memory-note-') || event.memoryNoteId) {
                                    // Fetch the full memory note details
                                    try {
                                      const noteId = event.memoryNoteId || event.id.replace('memory-note-', '');
                                      const notesResponse = await memoryNoteService.getMemoryNotes();
                                      if (notesResponse.success && notesResponse.data) {
                                        const note = notesResponse.data.find((n: any) => 
                                          (n._id === noteId) || (n.id === noteId) || 
                                          (`memory-note-${n._id}` === event.id) || 
                                          (`memory-note-${n.id}` === event.id)
                                        );
                                        if (note) {
                                          setSelectedMemoryNote(note);
                                          setViewMemoryNoteModalVisible(true);
                                          return;
                                        }
                                      }
                                    } catch (error) {
                                      console.error('Error fetching memory note:', error);
                                    }
                                    // Fallback: show basic info
                                    setSelectedMemoryNote({
                                      _id: event.memoryNoteId || event.id.replace('memory-note-', ''),
                                      title: event.title,
                                      content: event.description || '',
                                      date: event.start.format('YYYY-MM-DD'),
                                      time: event.start.format('HH:mm')
                                    });
                                    setViewMemoryNoteModalVisible(true);
                                  } else {
                                    // Regular event - open event edit modal
                                    setSelectedEvent(event);
                                    setEventModalVisible(true);
                                  }
                                }}
                              >
                                <div style={{ fontWeight: 500, fontSize: isMobile ? '10px' : '12px' }}>
                                  {isMobile ? event.title.substring(0, 15) + (event.title.length > 15 ? '...' : '') : event.title}
                                </div>
                                {event.clientName && !isMobile && (
                                  <div style={{ fontSize: 11, opacity: 0.9 }}>{event.clientName}</div>
                                )}
                              </div>
                            </Popover>
                          );
                        })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* Current Time Indicator */}
              <div
                style={{
                  position: 'absolute',
                  left: 80,
                  right: 0,
                  top: `${((dayjs().hour() - 13) * 60 + dayjs().minute()) / 60 * 60}px`,
                  height: 2,
                  background: '#ea4335',
                  zIndex: 20,
                  pointerEvents: 'none'
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: -6,
                    top: -4,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: '#ea4335'
                  }}
                />
              </div>
            </div>
          </div>
        </Content>
      </Layout>

      {/* Create/Edit Event Modal */}
      <Modal
        title={selectedEvent ? 'Edit Event' : 'Create Event'}
        open={eventModalVisible}
        onCancel={() => {
          setEventModalVisible(false);
          setSelectedEvent(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={isMobile ? '95%' : 600}
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEventSubmit}
          initialValues={{
            type: 'appointment',
            date: dayjs(),
            startTime: dayjs().hour(14).minute(0),
            endTime: dayjs().hour(15).minute(0)
          }}
        >
          <Form.Item
            name="title"
            label="Event Title"
            rules={[{ required: true, message: 'Please enter event title' }]}
          >
            <Input placeholder="Add title" />
          </Form.Item>

          <Form.Item name="type" label="Event Type">
            <Select>
              <Option value="appointment">Appointment</Option>
              <Option value="meeting">Meeting</Option>
              <Option value="property-view">Property View</Option>
              <Option value="task">Task</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please select date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="startTime"
                label="Start Time"
                rules={[{ required: true, message: 'Please select start time' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="endTime"
                label="End Time"
                rules={[{ required: true, message: 'Please select end time' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="clientName" label="Client Name">
            <Input placeholder="Client name" />
          </Form.Item>

          <Form.Item name="propertyAddress" label="Property Address">
            <Input placeholder="Property address" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={4} placeholder="Add description" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Create Task Modal */}
      <Modal
        title="Create Task"
        open={taskModalVisible}
        onCancel={() => {
          setTaskModalVisible(false);
          taskForm.resetFields();
        }}
        onOk={() => taskForm.submit()}
        width={isMobile ? '95%' : 600}
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Form
          form={taskForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              const taskData: Partial<import('../services/agentService').Task> = {
                title: values.title,
                description: values.description || '',
                type: (values.type as any) || 'other',
                priority: (values.priority as any) || 'medium',
                status: 'pending' as const,
                dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
                startTime: '14:00',
                endTime: '15:00',
                clientId: '',
                clientName: values.clientName || ''
              };
              
              const result = await agentService.addTask(taskData);
              
              if (result.success) {
                message.success('Task created successfully and saved to MongoDB');
                
                // Add to calendar immediately with the ID from the API response
                const dueDate = values.dueDate ? dayjs(values.dueDate) : dayjs();
                let color = '#722ed1';
                if (values.type === 'meeting') color = '#52c41a';
                else if (values.type === 'property-viewing') color = '#1890ff';
                else if (values.type === 'follow-up') color = '#fa8c16';
                
                const taskDataAny = result.data as any;
                const newEvent: CalendarEvent = {
                  id: `task-${taskDataAny?._id || taskDataAny?.id || Date.now()}`,
                  title: values.title,
                  start: dueDate.hour(14).minute(0),
                  end: dueDate.hour(15).minute(0),
                  type: values.type === 'property-viewing' ? 'property-view' : values.type === 'meeting' ? 'meeting' : 'task',
                  color: color,
                  description: values.description,
                  clientName: values.clientName || ''
                };
                setEvents(prev => [...prev, newEvent]);
                
                // Reload events from API after a delay to ensure database is committed
                setTimeout(async () => {
                  await loadCalendarEvents();
                }, 1000);
              } else {
                message.error('Failed to save task: ' + (result.message || 'Unknown error'));
              }
              
              setTaskModalVisible(false);
              taskForm.resetFields();
              setSelectedDateTime(null); // Clear selected date/time after creating
            } catch (error) {
              console.error('Error creating task:', error);
              message.error('Failed to create task');
            }
          }}
          initialValues={{
            type: 'other',
            priority: 'medium',
            dueDate: dayjs()
          }}
        >
          <Form.Item
            name="title"
            label="Task Title"
            rules={[{ required: true, message: 'Please enter task title' }]}
          >
            <Input placeholder="Enter task title" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={4} placeholder="Add description" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="type" label="Type">
                <Select>
                  <Option value="follow-up">Follow-up</Option>
                  <Option value="meeting">Meeting</Option>
                  <Option value="property-viewing">Property Viewing</Option>
                  <Option value="documentation">Documentation</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="Priority">
                <Select>
                  <Option value="low">Low</Option>
                  <Option value="medium">Medium</Option>
                  <Option value="high">High</Option>
                  <Option value="urgent">Urgent</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="dueDate"
            label="Due Date"
            rules={[{ required: true, message: 'Please select due date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="clientName" label="Client Name">
            <Input placeholder="Client name (optional)" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Create Appointment Modal */}
      <Modal
        title="Schedule Appointment"
        open={appointmentModalVisible}
        onCancel={() => {
          setAppointmentModalVisible(false);
          appointmentForm.resetFields();
        }}
        onOk={() => appointmentForm.submit()}
        width={isMobile ? '95%' : 600}
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Form
          form={appointmentForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              // Create visit request for appointment
              const appointmentData = {
                apartmentId: values.apartmentId || '',
                apartmentTitle: values.apartmentTitle || '',
                apartmentLocation: values.propertyAddress || '',
                preferredDate: values.date.format('YYYY-MM-DD'),
                preferredTime: values.startTime.format('HH:mm'),
                additionalNotes: values.description || ''
              };
              
              // Create visit request
              const visitResult = await visitRequestService.createVisitRequest(appointmentData);
              
              // Also create as a task in MongoDB for calendar persistence
              const visitDate = values.date || dayjs();
              const timeParts = values.startTime ? values.startTime.format('HH:mm').split(':') : [14, 0];
              const hour = parseInt(timeParts[0]) || 14;
              const minute = parseInt(timeParts[1]) || 0;
              
              const taskData: Partial<import('../services/agentService').Task> = {
                title: values.title || `Property Visit - ${values.apartmentTitle || 'Property'}`,
                description: values.description || '',
                type: 'appointment' as const,
                priority: 'medium' as const,
                status: 'pending' as const,
                dueDate: visitDate.format('YYYY-MM-DD'),
                startTime: values.startTime ? values.startTime.format('HH:mm') : '14:00',
                endTime: values.startTime ? values.startTime.add(1, 'hour').format('HH:mm') : '15:00',
                clientId: '',
                clientName: values.clientName || 'Client',
                propertyAddress: values.propertyAddress || values.apartmentLocation || '',
                propertyTitle: values.apartmentTitle || ''
              };
              
              const taskResult = await agentService.addTask(taskData);
              
              if (visitResult.success && taskResult.success) {
                message.success('Appointment scheduled successfully and saved to MongoDB');
                
                // Add to calendar immediately with the ID from the API response
                const taskDataAny = taskResult.data as any;
                const newEvent: CalendarEvent = {
                  id: `task-${taskDataAny?._id || taskDataAny?.id || Date.now()}`,
                  title: values.title || `Property Visit - ${values.apartmentTitle || 'Property'}`,
                  start: visitDate.hour(hour).minute(minute),
                  end: visitDate.hour(hour + 1).minute(minute),
                  type: 'property-view',
                  color: '#1890ff',
                  clientName: values.clientName || 'Client',
                  propertyAddress: values.propertyAddress || values.apartmentLocation || '',
                  description: values.description || ''
                };
                setEvents(prev => [...prev, newEvent]);
                
                // Reload events from API after a delay to ensure database is committed
                setTimeout(async () => {
                  await loadCalendarEvents();
                }, 1000);
              } else if (visitResult.success) {
                message.warning('Appointment created but task save failed: ' + (taskResult.message || 'Unknown error'));
              } else {
                message.error('Failed to schedule appointment: ' + (visitResult.message || 'Unknown error'));
              }
              
              setAppointmentModalVisible(false);
              appointmentForm.resetFields();
              setSelectedDateTime(null); // Clear selected date/time after creating
            } catch (error) {
              console.error('Error creating appointment:', error);
              message.error('Failed to schedule appointment');
            }
          }}
          initialValues={{
            date: dayjs(),
            startTime: dayjs().hour(14).minute(0)
          }}
        >
          <Form.Item
            name="title"
            label="Appointment Title"
            rules={[{ required: true, message: 'Please enter appointment title' }]}
          >
            <Input placeholder="Enter appointment title" />
          </Form.Item>

          <Form.Item
            name="date"
            label="Date"
            rules={[{ required: true, message: 'Please select date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="startTime"
            label="Time"
            rules={[{ required: true, message: 'Please select time' }]}
          >
            <TimePicker style={{ width: '100%' }} format="HH:mm" />
          </Form.Item>

          <Form.Item name="apartmentTitle" label="Property Title">
            <Input placeholder="Property title" />
          </Form.Item>

          <Form.Item name="propertyAddress" label="Property Address">
            <Input placeholder="Property address" />
          </Form.Item>

          <Form.Item name="clientName" label="Client Name">
            <Input placeholder="Client name" />
          </Form.Item>

          <Form.Item name="description" label="Notes">
            <TextArea rows={4} placeholder="Additional notes" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Create Memory Notes Modal */}
      <Modal
        title="Create Memory Notes"
        open={memoryNotesModalVisible}
        onCancel={() => {
          setMemoryNotesModalVisible(false);
          memoryNotesForm.resetFields();
        }}
        onOk={() => memoryNotesForm.submit()}
        width={isMobile ? '95%' : 600}
        style={{ top: isMobile ? 20 : undefined }}
      >
        <Form
          form={memoryNotesForm}
          layout="vertical"
          onFinish={async (values) => {
            try {
              // Check if user is authenticated before creating
              const agentToken = localStorage.getItem('seahome_agent_token');
              const regularToken = localStorage.getItem('seahome_token');
              const userToken = localStorage.getItem('seahome_user_token');
              const token = agentToken || regularToken || userToken;
              
              if (!token) {
                message.error('You are not logged in. Please log in again.');
                return;
              }
              
              // Create memory note via dedicated API
              const noteData = {
                title: values.title,
                content: values.content,
                date: values.date.format('YYYY-MM-DD'),
                time: values.time ? values.time.format('HH:mm') : undefined,
                tags: values.tags ? (typeof values.tags === 'string' ? values.tags.split(',').map((t: string) => t.trim()) : values.tags) : []
              };
              
              console.log('📝 Submitting memory note:', noteData);
              const result = await memoryNoteService.createMemoryNote(noteData);
              
              if (result.success) {
                message.success('Memory notes saved successfully to MongoDB');
                
                // Add to calendar immediately with proper date handling
                const noteDate = values.date || dayjs();
                const noteTime = values.time || dayjs().hour(14).minute(0);
                const noteDataAny = result.data as any;
                
                // Create dayjs objects for start and end times (clone to avoid mutation)
                const startTime = noteDate.clone().hour(noteTime.hour()).minute(noteTime.minute()).second(0).millisecond(0);
                const endTime = startTime.clone().add(1, 'hour');
                
                const newEvent: CalendarEvent = {
                  id: `memory-note-${noteDataAny?._id || noteDataAny?.id || Date.now()}`,
                  title: values.title || 'Memory Note',
                  start: startTime,
                  end: endTime,
                  type: 'task',
                  color: '#722ed1',
                  description: values.content || '',
                  memoryNoteId: noteDataAny?._id || noteDataAny?.id // Store the memory note ID
                };
                
                console.log('✅ Adding memory note to calendar:', {
                  id: newEvent.id,
                  title: newEvent.title,
                  start: newEvent.start.format('YYYY-MM-DD HH:mm'),
                  end: newEvent.end.format('YYYY-MM-DD HH:mm'),
                  date: noteDate.format('YYYY-MM-DD'),
                  time: noteTime.format('HH:mm')
                });
                
                // Add immediately to calendar
                setEvents(prev => {
                  // Check if event already exists (avoid duplicates)
                  const exists = prev.some(e => e.id === newEvent.id || (e.memoryNoteId && e.memoryNoteId === newEvent.memoryNoteId));
                  if (!exists) {
                    console.log('✅ Memory note added to events array. Total events:', prev.length + 1);
                    return [...prev, newEvent];
                  }
                  console.log('⚠️ Memory note already exists in events array');
                  return prev;
                });
                
                // Reload events from API after a delay to ensure database is committed
                setTimeout(async () => {
                  console.log('🔄 Reloading calendar events after memory note creation...');
                  await loadCalendarEvents();
                }, 1000);
              } else {
                const errorMsg = result.message || 'Unknown error';
                message.error('Failed to save memory notes: ' + errorMsg);
                
                // If session expired, suggest logging out and back in
                if (errorMsg.includes('expired') || errorMsg.includes('session') || errorMsg.includes('Invalid or expired token')) {
                  setTimeout(() => {
                    Modal.confirm({
                      title: 'Session Expired',
                      content: 'Your session has expired. Would you like to log out and log back in?',
                      okText: 'Log Out',
                      cancelText: 'Cancel',
                      onOk: () => {
                        // Clear all auth data
                        localStorage.removeItem('seahome_agent_token');
                        localStorage.removeItem('seahome_token');
                        localStorage.removeItem('seahome_user_token');
                        localStorage.removeItem('seahome_agent');
                        localStorage.removeItem('seahome_user');
                        window.location.href = '/login';
                      }
                    });
                  }, 1000);
                }
              }
              
              setMemoryNotesModalVisible(false);
              memoryNotesForm.resetFields();
              setSelectedDateTime(null); // Clear selected date/time after creating
            } catch (error) {
              console.error('Error saving memory notes:', error);
              message.error('Failed to save memory notes');
            }
          }}
          initialValues={{
            date: dayjs(),
            time: dayjs().hour(14).minute(0)
          }}
        >
          <Form.Item
            name="title"
            label="Note Title"
            rules={[{ required: true, message: 'Please enter note title' }]}
          >
            <Input placeholder="Enter note title" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: 'Please select date' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="time"
                label="Time"
                rules={[{ required: true, message: 'Please select time' }]}
              >
                <TimePicker style={{ width: '100%' }} format="HH:mm" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="content"
            label="Notes"
            rules={[{ required: true, message: 'Please enter your notes' }]}
          >
            <TextArea rows={8} placeholder="Write your memory notes here..." />
          </Form.Item>

          <Form.Item name="tags" label="Tags (optional)">
            <Input placeholder="Enter tags separated by commas" />
          </Form.Item>
        </Form>
      </Modal>

      {/* View Memory Note Modal */}
      <Modal
        title="Memory Note"
        open={viewMemoryNoteModalVisible}
        onCancel={() => {
          setViewMemoryNoteModalVisible(false);
          setSelectedMemoryNote(null);
        }}
        footer={[
          <Button key="close" onClick={() => {
            setViewMemoryNoteModalVisible(false);
            setSelectedMemoryNote(null);
          }}>
            Close
          </Button>,
          <Button 
            key="edit" 
            type="primary"
            onClick={async () => {
              // Close view modal and open edit modal
              setViewMemoryNoteModalVisible(false);
              if (selectedMemoryNote) {
                // Pre-fill the form with existing data
                memoryNotesForm.setFieldsValue({
                  title: selectedMemoryNote.title,
                  content: selectedMemoryNote.content,
                  date: selectedMemoryNote.date ? dayjs(selectedMemoryNote.date) : dayjs(),
                  time: selectedMemoryNote.time ? dayjs(selectedMemoryNote.time, 'HH:mm') : dayjs().hour(14).minute(0),
                  tags: selectedMemoryNote.tags ? (Array.isArray(selectedMemoryNote.tags) ? selectedMemoryNote.tags.join(', ') : selectedMemoryNote.tags) : ''
                });
                setMemoryNotesModalVisible(true);
              }
            }}
          >
            Edit
          </Button>
        ]}
        width={isMobile ? '95%' : 600}
        style={{ top: isMobile ? 20 : undefined }}
      >
        {selectedMemoryNote && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 18 }}>{selectedMemoryNote.title}</Text>
            </div>
            
            <div style={{ marginBottom: 16 }}>
              <Space>
                <CalendarOutlined />
                <Text type="secondary">
                  {selectedMemoryNote.date ? dayjs(selectedMemoryNote.date).format('MMMM DD, YYYY') : 'No date'}
                </Text>
                {selectedMemoryNote.time && (
                  <>
                    <Divider type="vertical" />
                    <Text type="secondary">
                      {dayjs(selectedMemoryNote.time, 'HH:mm').format('h:mm A')}
                    </Text>
                  </>
                )}
              </Space>
            </div>

            <Divider />

            <div style={{ marginBottom: 16 }}>
              <Text strong>Content:</Text>
              <div style={{ 
                marginTop: 8, 
                padding: 12, 
                background: '#f5f5f5', 
                borderRadius: 4,
                whiteSpace: 'pre-wrap',
                minHeight: 100
              }}>
                {selectedMemoryNote.content || 'No content'}
              </div>
            </div>

            {selectedMemoryNote.tags && selectedMemoryNote.tags.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Text strong>Tags:</Text>
                <div style={{ marginTop: 8 }}>
                  {Array.isArray(selectedMemoryNote.tags) ? (
                    selectedMemoryNote.tags.map((tag: string, index: number) => (
                      <Badge key={index} count={tag} style={{ backgroundColor: '#722ed1', marginRight: 8 }} />
                    ))
                  ) : (
                    <Badge count={selectedMemoryNote.tags} style={{ backgroundColor: '#722ed1' }} />
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default AgentCalendarPage;

